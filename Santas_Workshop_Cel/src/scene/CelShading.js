import * as THREE from 'three';

/**
 * Hard two-tone cel shading for the whole game (see art-styles/cel-shading-3d).
 *
 * Every lit material here is a MeshLambertMaterial or MeshStandardMaterial, and both read their
 * lighting from the same few shader chunks. Swapping those chunks restyles every model at once:
 * towers, enemies, scenery and anything added later, with no per-model work.
 *
 * Rules: one key light, one hard step between lit and shadow, cast shadows land on the same shadow
 * tone, no mid-tones and no shiny highlights. Import this file before anything is drawn.
 */
export const CEL = {
  edge: 0.55, // half-Lambert value where shadow starts; higher = more shadow
  shadow: 0.55, // shadow brightness as a fraction of the lit color, as seen on screen
  tint: 0.45, // how far the shadow tone leans toward the map's sky color (0 = neutral grey)
  lift: 0.78 // below 1 brightens dark paint
};

const glsl = (n) => n.toFixed(4);

THREE.ShaderChunk.lights_fragment_begin = /* glsl */ `
  float celLit = 1.0;
  #if NUM_DIR_LIGHTS > 0
    // Light 0 is the key light: Three.js always lists the shadow-casting light first
    float celX = dot( normal, directionalLights[ 0 ].direction ) * 0.5 + 0.5 - ${glsl(CEL.edge)};
    float celW = fwidth( celX ) * 0.7 + 1e-5; // one pixel wide: a clean edge, not a gradient
    celLit = smoothstep( - celW, celW, celX );
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      if ( receiveShadow ) {
        DirectionalLightShadow celS = directionalLightShadows[ 0 ];
        float celCast = getShadow( directionalShadowMap[ 0 ], celS.shadowMapSize, celS.shadowIntensity, celS.shadowBias, celS.shadowRadius, vDirectionalShadowCoord[ 0 ] );
        float celCW = clamp( fwidth( celCast ) * 0.7, 0.02, 0.5 );
        celLit *= smoothstep( 0.5 - celCW, 0.5 + celCW, celCast );
      }
    #endif
  #endif
  // Brighten dark paint without washing it out, so greens and reds stay vivid when drawn flat
  float celTop = max( max( diffuseColor.r, diffuseColor.g ), max( diffuseColor.b, 0.012 ) );
  vec3 celPaint = diffuseColor.rgb * pow( celTop, ${glsl(CEL.lift - 1)} );
  // The hemisphere light carries the two tones: its sky color is "lit", its ground color is "shadow"
  #if NUM_HEMI_LIGHTS > 0
    vec3 celColor = celPaint * mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, celLit );
  #else
    vec3 celColor = celPaint * mix( 0.27, 1.0, celLit );
  #endif
  reflectedLight.directDiffuse = celColor;

  // Glow fills whatever brightness is left, so glowing parts keep their hue instead of blowing out to white
  float celPeak = max( 1.0, max( totalEmissiveRadiance.r, max( totalEmissiveRadiance.g, totalEmissiveRadiance.b ) ) );
  totalEmissiveRadiance = totalEmissiveRadiance / celPeak * ( 1.0 - min( celColor, vec3( 1.0 ) ) );
`;
// No bounced light, reflections or shine
THREE.ShaderChunk.lights_fragment_maps = '';
THREE.ShaderChunk.lights_fragment_end = '';

// Distance haze in flat bands too, so far hills read as paper cut-outs
THREE.ShaderChunk.fog_fragment = /* glsl */ `
  #ifdef USE_FOG
    float fogFactor = floor( smoothstep( fogNear, fogFar, vFogDepth ) * 5.0 + 0.5 ) / 5.0;
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
  #endif
`;

/** Colors go straight to the screen: film-style tone mapping would grey out the flat tones. */
export function setupCelRenderer(renderer) {
  renderer.toneMapping = THREE.NoToneMapping;
}

/**
 * The two tones, stored in a hemisphere light so the shader needs no extra settings.
 * Shadows lean a little toward the map's sky color, so snow in shade looks cold instead of dirty.
 */
export function makeToneLight(skyColor = 0x808080) {
  const sky = new THREE.Color(skyColor).getHSL({});
  const hue = new THREE.Color().setHSL(sky.h, 1, 0.72, THREE.SRGBColorSpace);
  const shade = new THREE.Color(0xffffff).lerp(hue, CEL.tint);
  // CEL.shadow is an on-screen fraction; the shader works in linear light
  shade.multiplyScalar(Math.pow(CEL.shadow, 2.2));
  return new THREE.HemisphereLight(0xffffff, shade, 1);
}

/** Night sky painted in flat bands, brightest at the horizon. */
export function makeBandedSky(skyColor, horizonColor) {
  const top = new THREE.Color(skyColor);
  const low = new THREE.Color(horizonColor);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { top: { value: top }, low: { value: low } },
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `
      uniform vec3 top, low; varying vec3 vDir;
      void main() {
        float h = clamp( normalize( vDir ).y * 2.2, 0.0, 0.999 );
        gl_FragColor = vec4( mix( low, top, floor( h * 5.0 ) / 4.0 ), 1.0 );
        #include <colorspace_fragment>
      }`
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), mat);
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  return dome;
}

/** Turn a soft painted decal into flat shapes: see-through levels snap to a few hard steps. */
export function hardenCanvas(canvas, levels = 2, { colors = false } = {}) {
  const g = canvas.getContext('2d');
  const img = g.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  const snap = (v) => Math.round((v / 255) * levels) * (255 / levels);
  for (let i = 0; i < d.length; i += 4) {
    if (colors) for (let k = 0; k < 3; k++) d[i + k] = snap(d[i + k]);
    d[i + 3] = snap(d[i + 3]);
  }
  g.putImageData(img, 0, 0);
  return canvas;
}

/** Round dot for snowflakes and stars (plain points draw as squares) */
let dot = null;
export function dotTexture() {
  if (dot) return dot;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(32, 32, 30, 0, Math.PI * 2);
  g.fill();
  dot = new THREE.CanvasTexture(c);
  return dot;
}
