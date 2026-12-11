(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(s){if(s.ep)return;s.ep=!0;const o=e(s);fetch(s.href,o)}})();/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const _r="170",vi={ROTATE:0,DOLLY:1,PAN:2},gi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},$c=0,Hr=1,Zc=2,ec=1,nc=2,pn=3,Nn=0,Ne=1,we=2,Ln=0,xi=1,mn=2,Gr=3,Vr=4,Jc=5,Xn=100,Qc=101,tl=102,el=103,nl=104,il=200,sl=201,ol=202,rl=203,To=204,Ao=205,al=206,cl=207,ll=208,hl=209,dl=210,ul=211,fl=212,pl=213,ml=214,Ro=0,Co=1,Po=2,yi=3,Io=4,Do=5,Lo=6,Uo=7,ic=0,gl=1,_l=2,Un=0,vl=1,xl=2,Ml=3,vr=4,wl=5,yl=6,Sl=7,sc=300,Si=301,Ei=302,No=303,Fo=304,Ns=306,Oo=1e3,Yn=1001,Bo=1002,Qe=1003,El=1004,Ji=1005,nn=1006,Gs=1007,jn=1008,xn=1009,oc=1010,rc=1011,Wi=1012,xr=1013,Zn=1014,gn=1015,qi=1016,Mr=1017,wr=1018,bi=1020,ac=35902,cc=1021,lc=1022,Ze=1023,hc=1024,dc=1025,Mi=1026,Ti=1027,uc=1028,yr=1029,fc=1030,Sr=1031,Er=1033,Ss=33776,Es=33777,bs=33778,Ts=33779,zo=35840,ko=35841,Ho=35842,Go=35843,Vo=36196,Wo=37492,Xo=37496,qo=37808,Yo=37809,jo=37810,Ko=37811,$o=37812,Zo=37813,Jo=37814,Qo=37815,tr=37816,er=37817,nr=37818,ir=37819,sr=37820,or=37821,As=36492,rr=36494,ar=36495,pc=36283,cr=36284,lr=36285,hr=36286,bl=3200,Tl=3201,mc=0,Al=1,Dn="",Ve="srgb",Ri="srgb-linear",Fs="linear",ne="srgb",ni=7680,Wr=519,Rl=512,Cl=513,Pl=514,gc=515,Il=516,Dl=517,Ll=518,Ul=519,Xr=35044,qr="300 es",_n=2e3,Ps=2001;class ti{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const o=s.indexOf(e);o!==-1&&s.splice(o,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let o=0,r=s.length;o<r;o++)s[o].call(this,t);t.target=null}}}const Ae=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Rs=Math.PI/180,dr=180/Math.PI;function Yi(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ae[i&255]+Ae[i>>8&255]+Ae[i>>16&255]+Ae[i>>24&255]+"-"+Ae[t&255]+Ae[t>>8&255]+"-"+Ae[t>>16&15|64]+Ae[t>>24&255]+"-"+Ae[e&63|128]+Ae[e>>8&255]+"-"+Ae[e>>16&255]+Ae[e>>24&255]+Ae[n&255]+Ae[n>>8&255]+Ae[n>>16&255]+Ae[n>>24&255]).toLowerCase()}function Se(i,t,e){return Math.max(t,Math.min(e,i))}function Nl(i,t){return(i%t+t)%t}function Vs(i,t,e){return(1-e)*i+e*t}function Li(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function De(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const Fl={DEG2RAD:Rs};class gt{constructor(t=0,e=0){gt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Se(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),o=this.x-t.x,r=this.y-t.y;return this.x=o*n-r*s+t.x,this.y=o*s+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ht{constructor(t,e,n,s,o,r,a,c,l){Ht.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,o,r,a,c,l)}set(t,e,n,s,o,r,a,c,l){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=o,h[5]=c,h[6]=n,h[7]=r,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,o=this.elements,r=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],p=n[5],m=n[8],_=s[0],g=s[3],f=s[6],M=s[1],y=s[4],v=s[7],D=s[2],P=s[5],A=s[8];return o[0]=r*_+a*M+c*D,o[3]=r*g+a*y+c*P,o[6]=r*f+a*v+c*A,o[1]=l*_+h*M+u*D,o[4]=l*g+h*y+u*P,o[7]=l*f+h*v+u*A,o[2]=d*_+p*M+m*D,o[5]=d*g+p*y+m*P,o[8]=d*f+p*v+m*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*r*h-e*a*l-n*o*h+n*a*c+s*o*l-s*r*c}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*r-a*l,d=a*c-h*o,p=l*o-r*c,m=e*u+n*d+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/m;return t[0]=u*_,t[1]=(s*l-h*n)*_,t[2]=(a*n-s*r)*_,t[3]=d*_,t[4]=(h*e-s*c)*_,t[5]=(s*o-a*e)*_,t[6]=p*_,t[7]=(n*c-l*e)*_,t[8]=(r*e-n*o)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,o,r,a){const c=Math.cos(o),l=Math.sin(o);return this.set(n*c,n*l,-n*(c*r+l*a)+r+t,-s*l,s*c,-s*(-l*r+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Ws.makeScale(t,e)),this}rotate(t){return this.premultiply(Ws.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ws.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Ws=new Ht;function _c(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Is(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ol(){const i=Is("canvas");return i.style.display="block",i}const Yr={};function zi(i){i in Yr||(Yr[i]=!0,console.warn(i))}function Bl(i,t,e){return new Promise(function(n,s){function o(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(o,e);break;default:n()}}setTimeout(o,e)})}function zl(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function kl(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Zt={enabled:!0,workingColorSpace:Ri,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ne&&(i.r=vn(i.r),i.g=vn(i.g),i.b=vn(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ne&&(i.r=wi(i.r),i.g=wi(i.g),i.b=wi(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Dn?Fs:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function vn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function wi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}const jr=[.64,.33,.3,.6,.15,.06],Kr=[.2126,.7152,.0722],$r=[.3127,.329],Zr=new Ht().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Jr=new Ht().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Zt.define({[Ri]:{primaries:jr,whitePoint:$r,transfer:Fs,toXYZ:Zr,fromXYZ:Jr,luminanceCoefficients:Kr,workingColorSpaceConfig:{unpackColorSpace:Ve},outputColorSpaceConfig:{drawingBufferColorSpace:Ve}},[Ve]:{primaries:jr,whitePoint:$r,transfer:ne,toXYZ:Zr,fromXYZ:Jr,luminanceCoefficients:Kr,outputColorSpaceConfig:{drawingBufferColorSpace:Ve}}});let ii;class Hl{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{ii===void 0&&(ii=Is("canvas")),ii.width=t.width,ii.height=t.height;const n=ii.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=ii}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Is("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),o=s.data;for(let r=0;r<o.length;r++)o[r]=vn(o[r]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(vn(e[n]/255)*255):e[n]=vn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Gl=0;class vc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Gl++}),this.uuid=Yi(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let o;if(Array.isArray(s)){o=[];for(let r=0,a=s.length;r<a;r++)s[r].isDataTexture?o.push(Xs(s[r].image)):o.push(Xs(s[r]))}else o=Xs(s);n.url=o}return e||(t.images[this.uuid]=n),n}}function Xs(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Hl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Vl=0;class Fe extends ti{constructor(t=Fe.DEFAULT_IMAGE,e=Fe.DEFAULT_MAPPING,n=Yn,s=Yn,o=nn,r=jn,a=Ze,c=xn,l=Fe.DEFAULT_ANISOTROPY,h=Dn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Vl++}),this.uuid=Yi(),this.name="",this.source=new vc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=o,this.minFilter=r,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new gt(0,0),this.repeat=new gt(1,1),this.center=new gt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ht,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==sc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Oo:t.x=t.x-Math.floor(t.x);break;case Yn:t.x=t.x<0?0:1;break;case Bo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Oo:t.y=t.y-Math.floor(t.y);break;case Yn:t.y=t.y<0?0:1;break;case Bo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Fe.DEFAULT_IMAGE=null;Fe.DEFAULT_MAPPING=sc;Fe.DEFAULT_ANISOTROPY=1;class se{constructor(t=0,e=0,n=0,s=1){se.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,o=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s+r[12]*o,this.y=r[1]*e+r[5]*n+r[9]*s+r[13]*o,this.z=r[2]*e+r[6]*n+r[10]*s+r[14]*o,this.w=r[3]*e+r[7]*n+r[11]*s+r[15]*o,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,o;const c=t.elements,l=c[0],h=c[4],u=c[8],d=c[1],p=c[5],m=c[9],_=c[2],g=c[6],f=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(m+g)<.1&&Math.abs(l+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const y=(l+1)/2,v=(p+1)/2,D=(f+1)/2,P=(h+d)/4,A=(u+_)/4,I=(m+g)/4;return y>v&&y>D?y<.01?(n=0,s=.707106781,o=.707106781):(n=Math.sqrt(y),s=P/n,o=A/n):v>D?v<.01?(n=.707106781,s=0,o=.707106781):(s=Math.sqrt(v),n=P/s,o=I/s):D<.01?(n=.707106781,s=.707106781,o=0):(o=Math.sqrt(D),n=A/o,s=I/o),this.set(n,s,o,e),this}let M=Math.sqrt((g-m)*(g-m)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(M)<.001&&(M=1),this.x=(g-m)/M,this.y=(u-_)/M,this.z=(d-h)/M,this.w=Math.acos((l+p+f-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Wl extends ti{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new se(0,0,t,e),this.scissorTest=!1,this.viewport=new se(0,0,t,e);const s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:nn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const o=new Fe(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);o.flipY=!1,o.generateMipmaps=n.generateMipmaps,o.internalFormat=n.internalFormat,this.textures=[];const r=n.count;for(let a=0;a<r;a++)this.textures[a]=o.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,o=this.textures.length;s<o;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new vc(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Jn extends Wl{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class xc extends Fe{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Qe,this.minFilter=Qe,this.wrapR=Yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Xl extends Fe{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Qe,this.minFilter=Qe,this.wrapR=Yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Qn{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,o,r,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3];const d=o[r+0],p=o[r+1],m=o[r+2],_=o[r+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=d,t[e+1]=p,t[e+2]=m,t[e+3]=_;return}if(u!==_||c!==d||l!==p||h!==m){let g=1-a;const f=c*d+l*p+h*m+u*_,M=f>=0?1:-1,y=1-f*f;if(y>Number.EPSILON){const D=Math.sqrt(y),P=Math.atan2(D,f*M);g=Math.sin(g*P)/D,a=Math.sin(a*P)/D}const v=a*M;if(c=c*g+d*v,l=l*g+p*v,h=h*g+m*v,u=u*g+_*v,g===1-a){const D=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=D,l*=D,h*=D,u*=D}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,o,r){const a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=o[r],d=o[r+1],p=o[r+2],m=o[r+3];return t[e]=a*m+h*u+c*p-l*d,t[e+1]=c*m+h*d+l*u-a*p,t[e+2]=l*m+h*p+a*d-c*u,t[e+3]=h*m-a*u-c*d-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,o=t._z,r=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(o/2),d=c(n/2),p=c(s/2),m=c(o/2);switch(r){case"XYZ":this._x=d*h*u+l*p*m,this._y=l*p*u-d*h*m,this._z=l*h*m+d*p*u,this._w=l*h*u-d*p*m;break;case"YXZ":this._x=d*h*u+l*p*m,this._y=l*p*u-d*h*m,this._z=l*h*m-d*p*u,this._w=l*h*u+d*p*m;break;case"ZXY":this._x=d*h*u-l*p*m,this._y=l*p*u+d*h*m,this._z=l*h*m+d*p*u,this._w=l*h*u-d*p*m;break;case"ZYX":this._x=d*h*u-l*p*m,this._y=l*p*u+d*h*m,this._z=l*h*m-d*p*u,this._w=l*h*u+d*p*m;break;case"YZX":this._x=d*h*u+l*p*m,this._y=l*p*u+d*h*m,this._z=l*h*m-d*p*u,this._w=l*h*u-d*p*m;break;case"XZY":this._x=d*h*u-l*p*m,this._y=l*p*u-d*h*m,this._z=l*h*m+d*p*u,this._w=l*h*u+d*p*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],o=e[8],r=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){const p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-c)*p,this._y=(o-l)*p,this._z=(r-s)*p}else if(n>a&&n>u){const p=2*Math.sqrt(1+n-a-u);this._w=(h-c)/p,this._x=.25*p,this._y=(s+r)/p,this._z=(o+l)/p}else if(a>u){const p=2*Math.sqrt(1+a-n-u);this._w=(o-l)/p,this._x=(s+r)/p,this._y=.25*p,this._z=(c+h)/p}else{const p=2*Math.sqrt(1+u-n-a);this._w=(r-s)/p,this._x=(o+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Se(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,o=t._z,r=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+r*a+s*l-o*c,this._y=s*h+r*c+o*a-n*l,this._z=o*h+r*l+n*c-s*a,this._w=r*h-n*a-s*c-o*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,o=this._z,r=this._w;let a=r*t._w+n*t._x+s*t._y+o*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=r,this._x=n,this._y=s,this._z=o,this;const c=1-a*a;if(c<=Number.EPSILON){const p=1-e;return this._w=p*r+e*this._w,this._x=p*n+e*this._x,this._y=p*s+e*this._y,this._z=p*o+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-e)*h)/l,d=Math.sin(e*h)/l;return this._w=r*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=o*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),o=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),o*Math.sin(e),o*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class T{constructor(t=0,e=0,n=0){T.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Qr.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Qr.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[3]*n+o[6]*s,this.y=o[1]*e+o[4]*n+o[7]*s,this.z=o[2]*e+o[5]*n+o[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,o=t.elements,r=1/(o[3]*e+o[7]*n+o[11]*s+o[15]);return this.x=(o[0]*e+o[4]*n+o[8]*s+o[12])*r,this.y=(o[1]*e+o[5]*n+o[9]*s+o[13])*r,this.z=(o[2]*e+o[6]*n+o[10]*s+o[14])*r,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,o=t.x,r=t.y,a=t.z,c=t.w,l=2*(r*s-a*n),h=2*(a*e-o*s),u=2*(o*n-r*e);return this.x=e+c*l+r*u-a*h,this.y=n+c*h+a*l-o*u,this.z=s+c*u+o*h-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s,this.y=o[1]*e+o[5]*n+o[9]*s,this.z=o[2]*e+o[6]*n+o[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,o=t.z,r=e.x,a=e.y,c=e.z;return this.x=s*c-o*a,this.y=o*r-n*c,this.z=n*a-s*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return qs.copy(this).projectOnVector(t),this.sub(qs)}reflect(t){return this.sub(qs.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Se(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const qs=new T,Qr=new Qn;class ji{constructor(t=new T(1/0,1/0,1/0),e=new T(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ye.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ye.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Ye.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const o=n.getAttribute("position");if(e===!0&&o!==void 0&&t.isInstancedMesh!==!0)for(let r=0,a=o.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,Ye):Ye.fromBufferAttribute(o,r),Ye.applyMatrix4(t.matrixWorld),this.expandByPoint(Ye);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Qi.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Qi.copy(n.boundingBox)),Qi.applyMatrix4(t.matrixWorld),this.union(Qi)}const s=t.children;for(let o=0,r=s.length;o<r;o++)this.expandByObject(s[o],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ye),Ye.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ui),ts.subVectors(this.max,Ui),si.subVectors(t.a,Ui),oi.subVectors(t.b,Ui),ri.subVectors(t.c,Ui),En.subVectors(oi,si),bn.subVectors(ri,oi),Bn.subVectors(si,ri);let e=[0,-En.z,En.y,0,-bn.z,bn.y,0,-Bn.z,Bn.y,En.z,0,-En.x,bn.z,0,-bn.x,Bn.z,0,-Bn.x,-En.y,En.x,0,-bn.y,bn.x,0,-Bn.y,Bn.x,0];return!Ys(e,si,oi,ri,ts)||(e=[1,0,0,0,1,0,0,0,1],!Ys(e,si,oi,ri,ts))?!1:(es.crossVectors(En,bn),e=[es.x,es.y,es.z],Ys(e,si,oi,ri,ts))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ye).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ye).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ln[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ln[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ln[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ln[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ln[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ln[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ln[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ln[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ln),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const ln=[new T,new T,new T,new T,new T,new T,new T,new T],Ye=new T,Qi=new ji,si=new T,oi=new T,ri=new T,En=new T,bn=new T,Bn=new T,Ui=new T,ts=new T,es=new T,zn=new T;function Ys(i,t,e,n,s){for(let o=0,r=i.length-3;o<=r;o+=3){zn.fromArray(i,o);const a=s.x*Math.abs(zn.x)+s.y*Math.abs(zn.y)+s.z*Math.abs(zn.z),c=t.dot(zn),l=e.dot(zn),h=n.dot(zn);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const ql=new ji,Ni=new T,js=new T;class Os{constructor(t=new T,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):ql.setFromPoints(t).getCenter(n);let s=0;for(let o=0,r=t.length;o<r;o++)s=Math.max(s,n.distanceToSquared(t[o]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ni.subVectors(t,this.center);const e=Ni.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Ni,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(js.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ni.copy(t.center).add(js)),this.expandByPoint(Ni.copy(t.center).sub(js))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const hn=new T,Ks=new T,ns=new T,Tn=new T,$s=new T,is=new T,Zs=new T;class Bs{constructor(t=new T,e=new T(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,hn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=hn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(hn.copy(this.origin).addScaledVector(this.direction,e),hn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Ks.copy(t).add(e).multiplyScalar(.5),ns.copy(e).sub(t).normalize(),Tn.copy(this.origin).sub(Ks);const o=t.distanceTo(e)*.5,r=-this.direction.dot(ns),a=Tn.dot(this.direction),c=-Tn.dot(ns),l=Tn.lengthSq(),h=Math.abs(1-r*r);let u,d,p,m;if(h>0)if(u=r*c-a,d=r*a-c,m=o*h,u>=0)if(d>=-m)if(d<=m){const _=1/h;u*=_,d*=_,p=u*(u+r*d+2*a)+d*(r*u+d+2*c)+l}else d=o,u=Math.max(0,-(r*d+a)),p=-u*u+d*(d+2*c)+l;else d=-o,u=Math.max(0,-(r*d+a)),p=-u*u+d*(d+2*c)+l;else d<=-m?(u=Math.max(0,-(-r*o+a)),d=u>0?-o:Math.min(Math.max(-o,-c),o),p=-u*u+d*(d+2*c)+l):d<=m?(u=0,d=Math.min(Math.max(-o,-c),o),p=d*(d+2*c)+l):(u=Math.max(0,-(r*o+a)),d=u>0?o:Math.min(Math.max(-o,-c),o),p=-u*u+d*(d+2*c)+l);else d=r>0?-o:o,u=Math.max(0,-(r*d+a)),p=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Ks).addScaledVector(ns,d),p}intersectSphere(t,e){hn.subVectors(t.center,this.origin);const n=hn.dot(this.direction),s=hn.dot(hn)-n*n,o=t.radius*t.radius;if(s>o)return null;const r=Math.sqrt(o-s),a=n-r,c=n+r;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,o,r,a,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(t.min.x-d.x)*l,s=(t.max.x-d.x)*l):(n=(t.max.x-d.x)*l,s=(t.min.x-d.x)*l),h>=0?(o=(t.min.y-d.y)*h,r=(t.max.y-d.y)*h):(o=(t.max.y-d.y)*h,r=(t.min.y-d.y)*h),n>r||o>s||((o>n||isNaN(n))&&(n=o),(r<s||isNaN(s))&&(s=r),u>=0?(a=(t.min.z-d.z)*u,c=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,c=(t.min.z-d.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,hn)!==null}intersectTriangle(t,e,n,s,o){$s.subVectors(e,t),is.subVectors(n,t),Zs.crossVectors($s,is);let r=this.direction.dot(Zs),a;if(r>0){if(s)return null;a=1}else if(r<0)a=-1,r=-r;else return null;Tn.subVectors(this.origin,t);const c=a*this.direction.dot(is.crossVectors(Tn,is));if(c<0)return null;const l=a*this.direction.dot($s.cross(Tn));if(l<0||c+l>r)return null;const h=-a*Tn.dot(Zs);return h<0?null:this.at(h/r,o)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class le{constructor(t,e,n,s,o,r,a,c,l,h,u,d,p,m,_,g){le.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,o,r,a,c,l,h,u,d,p,m,_,g)}set(t,e,n,s,o,r,a,c,l,h,u,d,p,m,_,g){const f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=s,f[1]=o,f[5]=r,f[9]=a,f[13]=c,f[2]=l,f[6]=h,f[10]=u,f[14]=d,f[3]=p,f[7]=m,f[11]=_,f[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new le().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/ai.setFromMatrixColumn(t,0).length(),o=1/ai.setFromMatrixColumn(t,1).length(),r=1/ai.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*o,e[5]=n[5]*o,e[6]=n[6]*o,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,o=t.z,r=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(o),u=Math.sin(o);if(t.order==="XYZ"){const d=r*h,p=r*u,m=a*h,_=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=p+m*l,e[5]=d-_*l,e[9]=-a*c,e[2]=_-d*l,e[6]=m+p*l,e[10]=r*c}else if(t.order==="YXZ"){const d=c*h,p=c*u,m=l*h,_=l*u;e[0]=d+_*a,e[4]=m*a-p,e[8]=r*l,e[1]=r*u,e[5]=r*h,e[9]=-a,e[2]=p*a-m,e[6]=_+d*a,e[10]=r*c}else if(t.order==="ZXY"){const d=c*h,p=c*u,m=l*h,_=l*u;e[0]=d-_*a,e[4]=-r*u,e[8]=m+p*a,e[1]=p+m*a,e[5]=r*h,e[9]=_-d*a,e[2]=-r*l,e[6]=a,e[10]=r*c}else if(t.order==="ZYX"){const d=r*h,p=r*u,m=a*h,_=a*u;e[0]=c*h,e[4]=m*l-p,e[8]=d*l+_,e[1]=c*u,e[5]=_*l+d,e[9]=p*l-m,e[2]=-l,e[6]=a*c,e[10]=r*c}else if(t.order==="YZX"){const d=r*c,p=r*l,m=a*c,_=a*l;e[0]=c*h,e[4]=_-d*u,e[8]=m*u+p,e[1]=u,e[5]=r*h,e[9]=-a*h,e[2]=-l*h,e[6]=p*u+m,e[10]=d-_*u}else if(t.order==="XZY"){const d=r*c,p=r*l,m=a*c,_=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=d*u+_,e[5]=r*h,e[9]=p*u-m,e[2]=m*u-p,e[6]=a*h,e[10]=_*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Yl,t,jl)}lookAt(t,e,n){const s=this.elements;return Be.subVectors(t,e),Be.lengthSq()===0&&(Be.z=1),Be.normalize(),An.crossVectors(n,Be),An.lengthSq()===0&&(Math.abs(n.z)===1?Be.x+=1e-4:Be.z+=1e-4,Be.normalize(),An.crossVectors(n,Be)),An.normalize(),ss.crossVectors(Be,An),s[0]=An.x,s[4]=ss.x,s[8]=Be.x,s[1]=An.y,s[5]=ss.y,s[9]=Be.y,s[2]=An.z,s[6]=ss.z,s[10]=Be.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,o=this.elements,r=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],p=n[13],m=n[2],_=n[6],g=n[10],f=n[14],M=n[3],y=n[7],v=n[11],D=n[15],P=s[0],A=s[4],I=s[8],S=s[12],x=s[1],C=s[5],O=s[9],B=s[13],Y=s[2],W=s[6],X=s[10],Q=s[14],V=s[3],tt=s[7],it=s[11],at=s[15];return o[0]=r*P+a*x+c*Y+l*V,o[4]=r*A+a*C+c*W+l*tt,o[8]=r*I+a*O+c*X+l*it,o[12]=r*S+a*B+c*Q+l*at,o[1]=h*P+u*x+d*Y+p*V,o[5]=h*A+u*C+d*W+p*tt,o[9]=h*I+u*O+d*X+p*it,o[13]=h*S+u*B+d*Q+p*at,o[2]=m*P+_*x+g*Y+f*V,o[6]=m*A+_*C+g*W+f*tt,o[10]=m*I+_*O+g*X+f*it,o[14]=m*S+_*B+g*Q+f*at,o[3]=M*P+y*x+v*Y+D*V,o[7]=M*A+y*C+v*W+D*tt,o[11]=M*I+y*O+v*X+D*it,o[15]=M*S+y*B+v*Q+D*at,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],o=t[12],r=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],d=t[10],p=t[14],m=t[3],_=t[7],g=t[11],f=t[15];return m*(+o*c*u-s*l*u-o*a*d+n*l*d+s*a*p-n*c*p)+_*(+e*c*p-e*l*d+o*r*d-s*r*p+s*l*h-o*c*h)+g*(+e*l*u-e*a*p-o*r*u+n*r*p+o*a*h-n*l*h)+f*(-s*a*h-e*c*u+e*a*d+s*r*u-n*r*d+n*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],d=t[10],p=t[11],m=t[12],_=t[13],g=t[14],f=t[15],M=u*g*l-_*d*l+_*c*p-a*g*p-u*c*f+a*d*f,y=m*d*l-h*g*l-m*c*p+r*g*p+h*c*f-r*d*f,v=h*_*l-m*u*l+m*a*p-r*_*p-h*a*f+r*u*f,D=m*u*c-h*_*c-m*a*d+r*_*d+h*a*g-r*u*g,P=e*M+n*y+s*v+o*D;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/P;return t[0]=M*A,t[1]=(_*d*o-u*g*o-_*s*p+n*g*p+u*s*f-n*d*f)*A,t[2]=(a*g*o-_*c*o+_*s*l-n*g*l-a*s*f+n*c*f)*A,t[3]=(u*c*o-a*d*o-u*s*l+n*d*l+a*s*p-n*c*p)*A,t[4]=y*A,t[5]=(h*g*o-m*d*o+m*s*p-e*g*p-h*s*f+e*d*f)*A,t[6]=(m*c*o-r*g*o-m*s*l+e*g*l+r*s*f-e*c*f)*A,t[7]=(r*d*o-h*c*o+h*s*l-e*d*l-r*s*p+e*c*p)*A,t[8]=v*A,t[9]=(m*u*o-h*_*o-m*n*p+e*_*p+h*n*f-e*u*f)*A,t[10]=(r*_*o-m*a*o+m*n*l-e*_*l-r*n*f+e*a*f)*A,t[11]=(h*a*o-r*u*o-h*n*l+e*u*l+r*n*p-e*a*p)*A,t[12]=D*A,t[13]=(h*_*s-m*u*s+m*n*d-e*_*d-h*n*g+e*u*g)*A,t[14]=(m*a*s-r*_*s-m*n*c+e*_*c+r*n*g-e*a*g)*A,t[15]=(r*u*s-h*a*s+h*n*c-e*u*c-r*n*d+e*a*d)*A,this}scale(t){const e=this.elements,n=t.x,s=t.y,o=t.z;return e[0]*=n,e[4]*=s,e[8]*=o,e[1]*=n,e[5]*=s,e[9]*=o,e[2]*=n,e[6]*=s,e[10]*=o,e[3]*=n,e[7]*=s,e[11]*=o,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),o=1-n,r=t.x,a=t.y,c=t.z,l=o*r,h=o*a;return this.set(l*r+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*r,0,l*c-s*a,h*c+s*r,o*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,o,r){return this.set(1,n,o,0,t,1,r,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,o=e._x,r=e._y,a=e._z,c=e._w,l=o+o,h=r+r,u=a+a,d=o*l,p=o*h,m=o*u,_=r*h,g=r*u,f=a*u,M=c*l,y=c*h,v=c*u,D=n.x,P=n.y,A=n.z;return s[0]=(1-(_+f))*D,s[1]=(p+v)*D,s[2]=(m-y)*D,s[3]=0,s[4]=(p-v)*P,s[5]=(1-(d+f))*P,s[6]=(g+M)*P,s[7]=0,s[8]=(m+y)*A,s[9]=(g-M)*A,s[10]=(1-(d+_))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let o=ai.set(s[0],s[1],s[2]).length();const r=ai.set(s[4],s[5],s[6]).length(),a=ai.set(s[8],s[9],s[10]).length();this.determinant()<0&&(o=-o),t.x=s[12],t.y=s[13],t.z=s[14],je.copy(this);const l=1/o,h=1/r,u=1/a;return je.elements[0]*=l,je.elements[1]*=l,je.elements[2]*=l,je.elements[4]*=h,je.elements[5]*=h,je.elements[6]*=h,je.elements[8]*=u,je.elements[9]*=u,je.elements[10]*=u,e.setFromRotationMatrix(je),n.x=o,n.y=r,n.z=a,this}makePerspective(t,e,n,s,o,r,a=_n){const c=this.elements,l=2*o/(e-t),h=2*o/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s);let p,m;if(a===_n)p=-(r+o)/(r-o),m=-2*r*o/(r-o);else if(a===Ps)p=-r/(r-o),m=-r*o/(r-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,o,r,a=_n){const c=this.elements,l=1/(e-t),h=1/(n-s),u=1/(r-o),d=(e+t)*l,p=(n+s)*h;let m,_;if(a===_n)m=(r+o)*u,_=-2*u;else if(a===Ps)m=o*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-d,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=_,c[14]=-m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const ai=new T,je=new le,Yl=new T(0,0,0),jl=new T(1,1,1),An=new T,ss=new T,Be=new T,ta=new le,ea=new Qn;class on{constructor(t=0,e=0,n=0,s=on.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,o=s[0],r=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(Se(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-r,o)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Se(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,o),this._z=0);break;case"ZXY":this._x=Math.asin(Se(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,o));break;case"ZYX":this._y=Math.asin(-Se(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(c,o)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(Se(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,o)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Se(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,o)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return ta.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ta,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ea.setFromEuler(this),this.setFromQuaternion(ea,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}on.DEFAULT_ORDER="XYZ";class br{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Kl=0;const na=new T,ci=new Qn,dn=new le,os=new T,Fi=new T,$l=new T,Zl=new Qn,ia=new T(1,0,0),sa=new T(0,1,0),oa=new T(0,0,1),ra={type:"added"},Jl={type:"removed"},li={type:"childadded",child:null},Js={type:"childremoved",child:null};class ye extends ti{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Kl++}),this.uuid=Yi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ye.DEFAULT_UP.clone();const t=new T,e=new on,n=new Qn,s=new T(1,1,1);function o(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(o),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new le},normalMatrix:{value:new Ht}}),this.matrix=new le,this.matrixWorld=new le,this.matrixAutoUpdate=ye.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new br,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ci.setFromAxisAngle(t,e),this.quaternion.multiply(ci),this}rotateOnWorldAxis(t,e){return ci.setFromAxisAngle(t,e),this.quaternion.premultiply(ci),this}rotateX(t){return this.rotateOnAxis(ia,t)}rotateY(t){return this.rotateOnAxis(sa,t)}rotateZ(t){return this.rotateOnAxis(oa,t)}translateOnAxis(t,e){return na.copy(t).applyQuaternion(this.quaternion),this.position.add(na.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ia,t)}translateY(t){return this.translateOnAxis(sa,t)}translateZ(t){return this.translateOnAxis(oa,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(dn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?os.copy(t):os.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Fi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?dn.lookAt(Fi,os,this.up):dn.lookAt(os,Fi,this.up),this.quaternion.setFromRotationMatrix(dn),s&&(dn.extractRotation(s.matrixWorld),ci.setFromRotationMatrix(dn),this.quaternion.premultiply(ci.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(ra),li.child=t,this.dispatchEvent(li),li.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Jl),Js.child=t,this.dispatchEvent(Js),Js.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),dn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),dn.multiply(t.parent.matrixWorld)),t.applyMatrix4(dn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(ra),li.child=t,this.dispatchEvent(li),li.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let o=0,r=s.length;o<r;o++)s[o].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fi,t,$l),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fi,Zl,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let o=0,r=s.length;o<r;o++)s[o].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function o(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=o(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];o(t.shapes,u)}else o(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(o(t.materials,this.material[c]));s.material=a}else s.material=o(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(o(t.animations,c))}}if(e){const a=r(t.geometries),c=r(t.materials),l=r(t.textures),h=r(t.images),u=r(t.shapes),d=r(t.skeletons),p=r(t.animations),m=r(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),m.length>0&&(n.nodes=m)}return n.object=s,n;function r(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}ye.DEFAULT_UP=new T(0,1,0);ye.DEFAULT_MATRIX_AUTO_UPDATE=!0;ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Ke=new T,un=new T,Qs=new T,fn=new T,hi=new T,di=new T,aa=new T,to=new T,eo=new T,no=new T,io=new se,so=new se,oo=new se;class $e{constructor(t=new T,e=new T,n=new T){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Ke.subVectors(t,e),s.cross(Ke);const o=s.lengthSq();return o>0?s.multiplyScalar(1/Math.sqrt(o)):s.set(0,0,0)}static getBarycoord(t,e,n,s,o){Ke.subVectors(s,e),un.subVectors(n,e),Qs.subVectors(t,e);const r=Ke.dot(Ke),a=Ke.dot(un),c=Ke.dot(Qs),l=un.dot(un),h=un.dot(Qs),u=r*l-a*a;if(u===0)return o.set(0,0,0),null;const d=1/u,p=(l*c-a*h)*d,m=(r*h-a*c)*d;return o.set(1-p-m,m,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,fn)===null?!1:fn.x>=0&&fn.y>=0&&fn.x+fn.y<=1}static getInterpolation(t,e,n,s,o,r,a,c){return this.getBarycoord(t,e,n,s,fn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(o,fn.x),c.addScaledVector(r,fn.y),c.addScaledVector(a,fn.z),c)}static getInterpolatedAttribute(t,e,n,s,o,r){return io.setScalar(0),so.setScalar(0),oo.setScalar(0),io.fromBufferAttribute(t,e),so.fromBufferAttribute(t,n),oo.fromBufferAttribute(t,s),r.setScalar(0),r.addScaledVector(io,o.x),r.addScaledVector(so,o.y),r.addScaledVector(oo,o.z),r}static isFrontFacing(t,e,n,s){return Ke.subVectors(n,e),un.subVectors(t,e),Ke.cross(un).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ke.subVectors(this.c,this.b),un.subVectors(this.a,this.b),Ke.cross(un).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return $e.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return $e.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,o){return $e.getInterpolation(t,this.a,this.b,this.c,e,n,s,o)}containsPoint(t){return $e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return $e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,o=this.c;let r,a;hi.subVectors(s,n),di.subVectors(o,n),to.subVectors(t,n);const c=hi.dot(to),l=di.dot(to);if(c<=0&&l<=0)return e.copy(n);eo.subVectors(t,s);const h=hi.dot(eo),u=di.dot(eo);if(h>=0&&u<=h)return e.copy(s);const d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return r=c/(c-h),e.copy(n).addScaledVector(hi,r);no.subVectors(t,o);const p=hi.dot(no),m=di.dot(no);if(m>=0&&p<=m)return e.copy(o);const _=p*l-c*m;if(_<=0&&l>=0&&m<=0)return a=l/(l-m),e.copy(n).addScaledVector(di,a);const g=h*m-p*u;if(g<=0&&u-h>=0&&p-m>=0)return aa.subVectors(o,s),a=(u-h)/(u-h+(p-m)),e.copy(s).addScaledVector(aa,a);const f=1/(g+_+d);return r=_*f,a=d*f,e.copy(n).addScaledVector(hi,r).addScaledVector(di,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Mc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Rn={h:0,s:0,l:0},rs={h:0,s:0,l:0};function ro(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class qt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ve){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Zt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=Zt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Zt.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=Zt.workingColorSpace){if(t=Nl(t,1),e=Se(e,0,1),n=Se(n,0,1),e===0)this.r=this.g=this.b=n;else{const o=n<=.5?n*(1+e):n+e-n*e,r=2*n-o;this.r=ro(r,o,t+1/3),this.g=ro(r,o,t),this.b=ro(r,o,t-1/3)}return Zt.toWorkingColorSpace(this,s),this}setStyle(t,e=Ve){function n(o){o!==void 0&&parseFloat(o)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let o;const r=s[1],a=s[2];switch(r){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,e);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,e);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const o=s[1],r=o.length;if(r===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(o,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ve){const n=Mc[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=vn(t.r),this.g=vn(t.g),this.b=vn(t.b),this}copyLinearToSRGB(t){return this.r=wi(t.r),this.g=wi(t.g),this.b=wi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ve){return Zt.fromWorkingColorSpace(Re.copy(this),t),Math.round(Se(Re.r*255,0,255))*65536+Math.round(Se(Re.g*255,0,255))*256+Math.round(Se(Re.b*255,0,255))}getHexString(t=Ve){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Zt.workingColorSpace){Zt.fromWorkingColorSpace(Re.copy(this),e);const n=Re.r,s=Re.g,o=Re.b,r=Math.max(n,s,o),a=Math.min(n,s,o);let c,l;const h=(a+r)/2;if(a===r)c=0,l=0;else{const u=r-a;switch(l=h<=.5?u/(r+a):u/(2-r-a),r){case n:c=(s-o)/u+(s<o?6:0);break;case s:c=(o-n)/u+2;break;case o:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Zt.workingColorSpace){return Zt.fromWorkingColorSpace(Re.copy(this),e),t.r=Re.r,t.g=Re.g,t.b=Re.b,t}getStyle(t=Ve){Zt.fromWorkingColorSpace(Re.copy(this),t);const e=Re.r,n=Re.g,s=Re.b;return t!==Ve?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Rn),this.setHSL(Rn.h+t,Rn.s+e,Rn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Rn),t.getHSL(rs);const n=Vs(Rn.h,rs.h,e),s=Vs(Rn.s,rs.s,e),o=Vs(Rn.l,rs.l,e);return this.setHSL(n,s,o),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,o=t.elements;return this.r=o[0]*e+o[3]*n+o[6]*s,this.g=o[1]*e+o[4]*n+o[7]*s,this.b=o[2]*e+o[5]*n+o[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Re=new qt;qt.NAMES=Mc;let Ql=0;class Ci extends ti{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ql++}),this.uuid=Yi(),this.name="",this.blending=xi,this.side=Nn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=To,this.blendDst=Ao,this.blendEquation=Xn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qt(0,0,0),this.blendAlpha=0,this.depthFunc=yi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Wr,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ni,this.stencilZFail=ni,this.stencilZPass=ni,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==xi&&(n.blending=this.blending),this.side!==Nn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==To&&(n.blendSrc=this.blendSrc),this.blendDst!==Ao&&(n.blendDst=this.blendDst),this.blendEquation!==Xn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==yi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Wr&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ni&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ni&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ni&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(o){const r=[];for(const a in o){const c=o[a];delete c.metadata,r.push(c)}return r}if(e){const o=s(t.textures),r=s(t.images);o.length>0&&(n.textures=o),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let o=0;o!==s;++o)n[o]=e[o].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class pe extends Ci{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new qt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.combine=ic,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ge=new T,as=new gt;class We{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Xr,this.updateRanges=[],this.gpuType=gn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,o=this.itemSize;s<o;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)as.fromBufferAttribute(this,e),as.applyMatrix3(t),this.setXY(e,as.x,as.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ge.fromBufferAttribute(this,e),ge.applyMatrix3(t),this.setXYZ(e,ge.x,ge.y,ge.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ge.fromBufferAttribute(this,e),ge.applyMatrix4(t),this.setXYZ(e,ge.x,ge.y,ge.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ge.fromBufferAttribute(this,e),ge.applyNormalMatrix(t),this.setXYZ(e,ge.x,ge.y,ge.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ge.fromBufferAttribute(this,e),ge.transformDirection(t),this.setXYZ(e,ge.x,ge.y,ge.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Li(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=De(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Li(e,this.array)),e}setX(t,e){return this.normalized&&(e=De(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Li(e,this.array)),e}setY(t,e){return this.normalized&&(e=De(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Li(e,this.array)),e}setZ(t,e){return this.normalized&&(e=De(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Li(e,this.array)),e}setW(t,e){return this.normalized&&(e=De(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=De(e,this.array),n=De(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=De(e,this.array),n=De(n,this.array),s=De(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,o){return t*=this.itemSize,this.normalized&&(e=De(e,this.array),n=De(n,this.array),s=De(s,this.array),o=De(o,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=o,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Xr&&(t.usage=this.usage),t}}class wc extends We{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class yc extends We{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class oe extends We{constructor(t,e,n){super(new Float32Array(t),e,n)}}let th=0;const Ge=new le,ao=new ye,ui=new T,ze=new ji,Oi=new ji,Me=new T;class be extends ti{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:th++}),this.uuid=Yi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(_c(t)?yc:wc)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const o=new Ht().getNormalMatrix(t);n.applyNormalMatrix(o),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ge.makeRotationFromQuaternion(t),this.applyMatrix4(Ge),this}rotateX(t){return Ge.makeRotationX(t),this.applyMatrix4(Ge),this}rotateY(t){return Ge.makeRotationY(t),this.applyMatrix4(Ge),this}rotateZ(t){return Ge.makeRotationZ(t),this.applyMatrix4(Ge),this}translate(t,e,n){return Ge.makeTranslation(t,e,n),this.applyMatrix4(Ge),this}scale(t,e,n){return Ge.makeScale(t,e,n),this.applyMatrix4(Ge),this}lookAt(t){return ao.lookAt(t),ao.updateMatrix(),this.applyMatrix4(ao.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ui).negate(),this.translate(ui.x,ui.y,ui.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,o=t.length;s<o;s++){const r=t[s];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new oe(n,3))}else{for(let n=0,s=e.count;n<s;n++){const o=t[n];e.setXYZ(n,o.x,o.y,o.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ji);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new T(-1/0,-1/0,-1/0),new T(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const o=e[n];ze.setFromBufferAttribute(o),this.morphTargetsRelative?(Me.addVectors(this.boundingBox.min,ze.min),this.boundingBox.expandByPoint(Me),Me.addVectors(this.boundingBox.max,ze.max),this.boundingBox.expandByPoint(Me)):(this.boundingBox.expandByPoint(ze.min),this.boundingBox.expandByPoint(ze.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Os);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new T,1/0);return}if(t){const n=this.boundingSphere.center;if(ze.setFromBufferAttribute(t),e)for(let o=0,r=e.length;o<r;o++){const a=e[o];Oi.setFromBufferAttribute(a),this.morphTargetsRelative?(Me.addVectors(ze.min,Oi.min),ze.expandByPoint(Me),Me.addVectors(ze.max,Oi.max),ze.expandByPoint(Me)):(ze.expandByPoint(Oi.min),ze.expandByPoint(Oi.max))}ze.getCenter(n);let s=0;for(let o=0,r=t.count;o<r;o++)Me.fromBufferAttribute(t,o),s=Math.max(s,n.distanceToSquared(Me));if(e)for(let o=0,r=e.length;o<r;o++){const a=e[o],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Me.fromBufferAttribute(a,l),c&&(ui.fromBufferAttribute(t,l),Me.add(ui)),s=Math.max(s,n.distanceToSquared(Me))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,o=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new We(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),a=[],c=[];for(let I=0;I<n.count;I++)a[I]=new T,c[I]=new T;const l=new T,h=new T,u=new T,d=new gt,p=new gt,m=new gt,_=new T,g=new T;function f(I,S,x){l.fromBufferAttribute(n,I),h.fromBufferAttribute(n,S),u.fromBufferAttribute(n,x),d.fromBufferAttribute(o,I),p.fromBufferAttribute(o,S),m.fromBufferAttribute(o,x),h.sub(l),u.sub(l),p.sub(d),m.sub(d);const C=1/(p.x*m.y-m.x*p.y);isFinite(C)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-p.y).multiplyScalar(C),g.copy(u).multiplyScalar(p.x).addScaledVector(h,-m.x).multiplyScalar(C),a[I].add(_),a[S].add(_),a[x].add(_),c[I].add(g),c[S].add(g),c[x].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let I=0,S=M.length;I<S;++I){const x=M[I],C=x.start,O=x.count;for(let B=C,Y=C+O;B<Y;B+=3)f(t.getX(B+0),t.getX(B+1),t.getX(B+2))}const y=new T,v=new T,D=new T,P=new T;function A(I){D.fromBufferAttribute(s,I),P.copy(D);const S=a[I];y.copy(S),y.sub(D.multiplyScalar(D.dot(S))).normalize(),v.crossVectors(P,S);const C=v.dot(c[I])<0?-1:1;r.setXYZW(I,y.x,y.y,y.z,C)}for(let I=0,S=M.length;I<S;++I){const x=M[I],C=x.start,O=x.count;for(let B=C,Y=C+O;B<Y;B+=3)A(t.getX(B+0)),A(t.getX(B+1)),A(t.getX(B+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new We(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);const s=new T,o=new T,r=new T,a=new T,c=new T,l=new T,h=new T,u=new T;if(t)for(let d=0,p=t.count;d<p;d+=3){const m=t.getX(d+0),_=t.getX(d+1),g=t.getX(d+2);s.fromBufferAttribute(e,m),o.fromBufferAttribute(e,_),r.fromBufferAttribute(e,g),h.subVectors(r,o),u.subVectors(s,o),h.cross(u),a.fromBufferAttribute(n,m),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),a.add(h),c.add(h),l.add(h),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let d=0,p=e.count;d<p;d+=3)s.fromBufferAttribute(e,d+0),o.fromBufferAttribute(e,d+1),r.fromBufferAttribute(e,d+2),h.subVectors(r,o),u.subVectors(s,o),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Me.fromBufferAttribute(t,e),Me.normalize(),t.setXYZ(e,Me.x,Me.y,Me.z)}toNonIndexed(){function t(a,c){const l=a.array,h=a.itemSize,u=a.normalized,d=new l.constructor(c.length*h);let p=0,m=0;for(let _=0,g=c.length;_<g;_++){a.isInterleavedBufferAttribute?p=c[_]*a.data.stride+a.offset:p=c[_]*h;for(let f=0;f<h;f++)d[m++]=l[p++]}return new We(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new be,n=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,n);e.setAttribute(a,l)}const o=this.morphAttributes;for(const a in o){const c=[],l=o[a];for(let h=0,u=l.length;h<u;h++){const d=l[h],p=t(d,n);c.push(p)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let a=0,c=r.length;a<c;a++){const l=r[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let o=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){const p=l[u];h.push(p.toJSON(t.data))}h.length>0&&(s[c]=h,o=!0)}o&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const l in s){const h=s[l];this.setAttribute(l,h.clone(e))}const o=t.morphAttributes;for(const l in o){const h=[],u=o[l];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let l=0,h=r.length;l<h;l++){const u=r[l];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ca=new le,kn=new Bs,cs=new Os,la=new T,ls=new T,hs=new T,ds=new T,co=new T,us=new T,ha=new T,fs=new T;class E extends ye{constructor(t=new be,e=new pe){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=s.length;o<r;o++){const a=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,o=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(o&&a){us.set(0,0,0);for(let c=0,l=o.length;c<l;c++){const h=a[c],u=o[c];h!==0&&(co.fromBufferAttribute(u,t),r?us.addScaledVector(co,h):us.addScaledVector(co.sub(e),h))}e.add(us)}return e}raycast(t,e){const n=this.geometry,s=this.material,o=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),cs.copy(n.boundingSphere),cs.applyMatrix4(o),kn.copy(t.ray).recast(t.near),!(cs.containsPoint(kn.origin)===!1&&(kn.intersectSphere(cs,la)===null||kn.origin.distanceToSquared(la)>(t.far-t.near)**2))&&(ca.copy(o).invert(),kn.copy(t.ray).applyMatrix4(ca),!(n.boundingBox!==null&&kn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,kn)))}_computeIntersections(t,e,n){let s;const o=this.geometry,r=this.material,a=o.index,c=o.attributes.position,l=o.attributes.uv,h=o.attributes.uv1,u=o.attributes.normal,d=o.groups,p=o.drawRange;if(a!==null)if(Array.isArray(r))for(let m=0,_=d.length;m<_;m++){const g=d[m],f=r[g.materialIndex],M=Math.max(g.start,p.start),y=Math.min(a.count,Math.min(g.start+g.count,p.start+p.count));for(let v=M,D=y;v<D;v+=3){const P=a.getX(v),A=a.getX(v+1),I=a.getX(v+2);s=ps(this,f,t,n,l,h,u,P,A,I),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const m=Math.max(0,p.start),_=Math.min(a.count,p.start+p.count);for(let g=m,f=_;g<f;g+=3){const M=a.getX(g),y=a.getX(g+1),v=a.getX(g+2);s=ps(this,r,t,n,l,h,u,M,y,v),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(r))for(let m=0,_=d.length;m<_;m++){const g=d[m],f=r[g.materialIndex],M=Math.max(g.start,p.start),y=Math.min(c.count,Math.min(g.start+g.count,p.start+p.count));for(let v=M,D=y;v<D;v+=3){const P=v,A=v+1,I=v+2;s=ps(this,f,t,n,l,h,u,P,A,I),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const m=Math.max(0,p.start),_=Math.min(c.count,p.start+p.count);for(let g=m,f=_;g<f;g+=3){const M=g,y=g+1,v=g+2;s=ps(this,r,t,n,l,h,u,M,y,v),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}}function eh(i,t,e,n,s,o,r,a){let c;if(t.side===Ne?c=n.intersectTriangle(r,o,s,!0,a):c=n.intersectTriangle(s,o,r,t.side===Nn,a),c===null)return null;fs.copy(a),fs.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(fs);return l<e.near||l>e.far?null:{distance:l,point:fs.clone(),object:i}}function ps(i,t,e,n,s,o,r,a,c,l){i.getVertexPosition(a,ls),i.getVertexPosition(c,hs),i.getVertexPosition(l,ds);const h=eh(i,t,e,n,ls,hs,ds,ha);if(h){const u=new T;$e.getBarycoord(ha,ls,hs,ds,u),s&&(h.uv=$e.getInterpolatedAttribute(s,a,c,l,u,new gt)),o&&(h.uv1=$e.getInterpolatedAttribute(o,a,c,l,u,new gt)),r&&(h.normal=$e.getInterpolatedAttribute(r,a,c,l,u,new T),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:c,c:l,normal:new T,materialIndex:0};$e.getNormal(ls,hs,ds,d.normal),h.face=d,h.barycoord=u}return h}class Rt extends be{constructor(t=1,e=1,n=1,s=1,o=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:o,depthSegments:r};const a=this;s=Math.floor(s),o=Math.floor(o),r=Math.floor(r);const c=[],l=[],h=[],u=[];let d=0,p=0;m("z","y","x",-1,-1,n,e,t,r,o,0),m("z","y","x",1,-1,n,e,-t,r,o,1),m("x","z","y",1,1,t,n,e,s,r,2),m("x","z","y",1,-1,t,n,-e,s,r,3),m("x","y","z",1,-1,t,e,n,s,o,4),m("x","y","z",-1,-1,t,e,-n,s,o,5),this.setIndex(c),this.setAttribute("position",new oe(l,3)),this.setAttribute("normal",new oe(h,3)),this.setAttribute("uv",new oe(u,2));function m(_,g,f,M,y,v,D,P,A,I,S){const x=v/A,C=D/I,O=v/2,B=D/2,Y=P/2,W=A+1,X=I+1;let Q=0,V=0;const tt=new T;for(let it=0;it<X;it++){const at=it*C-B;for(let wt=0;wt<W;wt++){const At=wt*x-O;tt[_]=At*M,tt[g]=at*y,tt[f]=Y,l.push(tt.x,tt.y,tt.z),tt[_]=0,tt[g]=0,tt[f]=P>0?1:-1,h.push(tt.x,tt.y,tt.z),u.push(wt/A),u.push(1-it/I),Q+=1}}for(let it=0;it<I;it++)for(let at=0;at<A;at++){const wt=d+at+W*it,At=d+at+W*(it+1),k=d+(at+1)+W*(it+1),K=d+(at+1)+W*it;c.push(wt,At,K),c.push(At,k,K),V+=6}a.addGroup(p,V,S),p+=V,d+=Q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Rt(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Ai(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Ce(i){const t={};for(let e=0;e<i.length;e++){const n=Ai(i[e]);for(const s in n)t[s]=n[s]}return t}function nh(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Sc(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Zt.workingColorSpace}const ih={clone:Ai,merge:Ce};var sh=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,oh=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Fn extends Ci{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=sh,this.fragmentShader=oh,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ai(t.uniforms),this.uniformsGroups=nh(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const r=this.uniforms[s].value;r&&r.isTexture?e.uniforms[s]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[s]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[s]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[s]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[s]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[s]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[s]={type:"m4",value:r.toArray()}:e.uniforms[s]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Ec extends ye{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new le,this.projectionMatrix=new le,this.projectionMatrixInverse=new le,this.coordinateSystem=_n}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Cn=new T,da=new gt,ua=new gt;class Ue extends Ec{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=dr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Rs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return dr*2*Math.atan(Math.tan(Rs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Cn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Cn.x,Cn.y).multiplyScalar(-t/Cn.z),Cn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Cn.x,Cn.y).multiplyScalar(-t/Cn.z)}getViewSize(t,e){return this.getViewBounds(t,da,ua),e.subVectors(ua,da)}setViewOffset(t,e,n,s,o,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Rs*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,o=-.5*s;const r=this.view;if(this.view!==null&&this.view.enabled){const c=r.fullWidth,l=r.fullHeight;o+=r.offsetX*s/c,e-=r.offsetY*n/l,s*=r.width/c,n*=r.height/l}const a=this.filmOffset;a!==0&&(o+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const fi=-90,pi=1;class rh extends ye{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Ue(fi,pi,t,e);s.layers=this.layers,this.add(s);const o=new Ue(fi,pi,t,e);o.layers=this.layers,this.add(o);const r=new Ue(fi,pi,t,e);r.layers=this.layers,this.add(r);const a=new Ue(fi,pi,t,e);a.layers=this.layers,this.add(a);const c=new Ue(fi,pi,t,e);c.layers=this.layers,this.add(c);const l=new Ue(fi,pi,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,o,r,a,c]=e;for(const l of e)this.remove(l);if(t===_n)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),o.up.set(0,0,-1),o.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Ps)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),o.up.set(0,0,1),o.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[o,r,a,c,l,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,o),t.setRenderTarget(n,1,s),t.render(e,r),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,p),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class bc extends Fe{constructor(t,e,n,s,o,r,a,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:Si,super(t,e,n,s,o,r,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class ah extends Jn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new bc(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:nn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Rt(5,5,5),o=new Fn({name:"CubemapFromEquirect",uniforms:Ai(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ne,blending:Ln});o.uniforms.tEquirect.value=e;const r=new E(s,o),a=e.minFilter;return e.minFilter===jn&&(e.minFilter=nn),new rh(1,10,this).update(t,r),e.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(t,e,n,s){const o=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,s);t.setRenderTarget(o)}}const lo=new T,ch=new T,lh=new Ht;class Pn{constructor(t=new T(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=lo.subVectors(n,e).cross(ch.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(lo),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/s;return o<0||o>1?null:e.copy(t.start).addScaledVector(n,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||lh.getNormalMatrix(t),s=this.coplanarPoint(lo).applyMatrix4(t),o=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(o),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Hn=new Os,ms=new T;class Tr{constructor(t=new Pn,e=new Pn,n=new Pn,s=new Pn,o=new Pn,r=new Pn){this.planes=[t,e,n,s,o,r]}set(t,e,n,s,o,r){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(o),a[5].copy(r),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=_n){const n=this.planes,s=t.elements,o=s[0],r=s[1],a=s[2],c=s[3],l=s[4],h=s[5],u=s[6],d=s[7],p=s[8],m=s[9],_=s[10],g=s[11],f=s[12],M=s[13],y=s[14],v=s[15];if(n[0].setComponents(c-o,d-l,g-p,v-f).normalize(),n[1].setComponents(c+o,d+l,g+p,v+f).normalize(),n[2].setComponents(c+r,d+h,g+m,v+M).normalize(),n[3].setComponents(c-r,d-h,g-m,v-M).normalize(),n[4].setComponents(c-a,d-u,g-_,v-y).normalize(),e===_n)n[5].setComponents(c+a,d+u,g+_,v+y).normalize();else if(e===Ps)n[5].setComponents(a,u,_,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Hn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Hn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Hn)}intersectsSprite(t){return Hn.center.set(0,0,0),Hn.radius=.7071067811865476,Hn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Hn)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let o=0;o<6;o++)if(e[o].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(ms.x=s.normal.x>0?t.max.x:t.min.x,ms.y=s.normal.y>0?t.max.y:t.min.y,ms.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ms)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Tc(){let i=null,t=!1,e=null,n=null;function s(o,r){e(o,r),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(o){e=o},setContext:function(o){i=o}}}function hh(i){const t=new WeakMap;function e(a,c){const l=a.array,h=a.usage,u=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),a.onUploadCallback();let p;if(l instanceof Float32Array)p=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=i.SHORT;else if(l instanceof Uint32Array)p=i.UNSIGNED_INT;else if(l instanceof Int32Array)p=i.INT;else if(l instanceof Int8Array)p=i.BYTE;else if(l instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){const h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((p,m)=>p.start-m.start);let d=0;for(let p=1;p<u.length;p++){const m=u[d],_=u[p];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++d,u[d]=_)}u.length=d+1;for(let p=0,m=u.length;p<m;p++){const _=u[p];i.bufferSubData(l,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function o(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function r(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:o,update:r}}class Mn extends be{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const o=t/2,r=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=t/a,d=e/c,p=[],m=[],_=[],g=[];for(let f=0;f<h;f++){const M=f*d-r;for(let y=0;y<l;y++){const v=y*u-o;m.push(v,-M,0),_.push(0,0,1),g.push(y/a),g.push(1-f/c)}}for(let f=0;f<c;f++)for(let M=0;M<a;M++){const y=M+l*f,v=M+l*(f+1),D=M+1+l*(f+1),P=M+1+l*f;p.push(y,v,P),p.push(v,D,P)}this.setIndex(p),this.setAttribute("position",new oe(m,3)),this.setAttribute("normal",new oe(_,3)),this.setAttribute("uv",new oe(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Mn(t.width,t.height,t.widthSegments,t.heightSegments)}}var dh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,uh=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,fh=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ph=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,mh=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,gh=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,_h=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,vh=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,xh=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Mh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,wh=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,yh=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Sh=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Eh=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bh=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Th=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Ah=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Rh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ch=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ph=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ih=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Dh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Lh=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Uh=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Nh=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Fh=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Oh=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Bh=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,zh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,kh=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Hh="gl_FragColor = linearToOutputTexel( gl_FragColor );",Gh=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Vh=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Wh=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Xh=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,qh=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Yh=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,jh=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Kh=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,$h=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Zh=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Jh=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Qh=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,td=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ed=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,nd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,id=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,sd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,od=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,rd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ad=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,cd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,ld=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,hd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,dd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,ud=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,fd=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,pd=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,md=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gd=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,_d=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,vd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,xd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Md=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,yd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Sd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ed=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,bd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Td=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ad=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Cd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Pd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Id=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Dd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ld=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ud=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Nd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Fd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Od=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Bd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,zd=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,kd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Hd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Gd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Vd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Wd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Xd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,qd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Yd=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,jd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Kd=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,$d=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Zd=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Jd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Qd=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,tu=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,eu=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,nu=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,iu=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,su=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ou=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,ru=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,au=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,cu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,lu=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const hu=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,du=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,uu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fu=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,mu=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gu=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,_u=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,vu=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,xu=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Mu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,wu=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yu=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Su=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Eu=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,bu=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tu=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Au=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ru=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Cu=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Pu=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Iu=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Du=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Lu=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Uu=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Nu=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fu=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ou=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Bu=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,zu=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ku=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hu=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Gu=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Vu=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Wt={alphahash_fragment:dh,alphahash_pars_fragment:uh,alphamap_fragment:fh,alphamap_pars_fragment:ph,alphatest_fragment:mh,alphatest_pars_fragment:gh,aomap_fragment:_h,aomap_pars_fragment:vh,batching_pars_vertex:xh,batching_vertex:Mh,begin_vertex:wh,beginnormal_vertex:yh,bsdfs:Sh,iridescence_fragment:Eh,bumpmap_pars_fragment:bh,clipping_planes_fragment:Th,clipping_planes_pars_fragment:Ah,clipping_planes_pars_vertex:Rh,clipping_planes_vertex:Ch,color_fragment:Ph,color_pars_fragment:Ih,color_pars_vertex:Dh,color_vertex:Lh,common:Uh,cube_uv_reflection_fragment:Nh,defaultnormal_vertex:Fh,displacementmap_pars_vertex:Oh,displacementmap_vertex:Bh,emissivemap_fragment:zh,emissivemap_pars_fragment:kh,colorspace_fragment:Hh,colorspace_pars_fragment:Gh,envmap_fragment:Vh,envmap_common_pars_fragment:Wh,envmap_pars_fragment:Xh,envmap_pars_vertex:qh,envmap_physical_pars_fragment:id,envmap_vertex:Yh,fog_vertex:jh,fog_pars_vertex:Kh,fog_fragment:$h,fog_pars_fragment:Zh,gradientmap_pars_fragment:Jh,lightmap_pars_fragment:Qh,lights_lambert_fragment:td,lights_lambert_pars_fragment:ed,lights_pars_begin:nd,lights_toon_fragment:sd,lights_toon_pars_fragment:od,lights_phong_fragment:rd,lights_phong_pars_fragment:ad,lights_physical_fragment:cd,lights_physical_pars_fragment:ld,lights_fragment_begin:hd,lights_fragment_maps:dd,lights_fragment_end:ud,logdepthbuf_fragment:fd,logdepthbuf_pars_fragment:pd,logdepthbuf_pars_vertex:md,logdepthbuf_vertex:gd,map_fragment:_d,map_pars_fragment:vd,map_particle_fragment:xd,map_particle_pars_fragment:Md,metalnessmap_fragment:wd,metalnessmap_pars_fragment:yd,morphinstance_vertex:Sd,morphcolor_vertex:Ed,morphnormal_vertex:bd,morphtarget_pars_vertex:Td,morphtarget_vertex:Ad,normal_fragment_begin:Rd,normal_fragment_maps:Cd,normal_pars_fragment:Pd,normal_pars_vertex:Id,normal_vertex:Dd,normalmap_pars_fragment:Ld,clearcoat_normal_fragment_begin:Ud,clearcoat_normal_fragment_maps:Nd,clearcoat_pars_fragment:Fd,iridescence_pars_fragment:Od,opaque_fragment:Bd,packing:zd,premultiplied_alpha_fragment:kd,project_vertex:Hd,dithering_fragment:Gd,dithering_pars_fragment:Vd,roughnessmap_fragment:Wd,roughnessmap_pars_fragment:Xd,shadowmap_pars_fragment:qd,shadowmap_pars_vertex:Yd,shadowmap_vertex:jd,shadowmask_pars_fragment:Kd,skinbase_vertex:$d,skinning_pars_vertex:Zd,skinning_vertex:Jd,skinnormal_vertex:Qd,specularmap_fragment:tu,specularmap_pars_fragment:eu,tonemapping_fragment:nu,tonemapping_pars_fragment:iu,transmission_fragment:su,transmission_pars_fragment:ou,uv_pars_fragment:ru,uv_pars_vertex:au,uv_vertex:cu,worldpos_vertex:lu,background_vert:hu,background_frag:du,backgroundCube_vert:uu,backgroundCube_frag:fu,cube_vert:pu,cube_frag:mu,depth_vert:gu,depth_frag:_u,distanceRGBA_vert:vu,distanceRGBA_frag:xu,equirect_vert:Mu,equirect_frag:wu,linedashed_vert:yu,linedashed_frag:Su,meshbasic_vert:Eu,meshbasic_frag:bu,meshlambert_vert:Tu,meshlambert_frag:Au,meshmatcap_vert:Ru,meshmatcap_frag:Cu,meshnormal_vert:Pu,meshnormal_frag:Iu,meshphong_vert:Du,meshphong_frag:Lu,meshphysical_vert:Uu,meshphysical_frag:Nu,meshtoon_vert:Fu,meshtoon_frag:Ou,points_vert:Bu,points_frag:zu,shadow_vert:ku,shadow_frag:Hu,sprite_vert:Gu,sprite_frag:Vu},ct={common:{diffuse:{value:new qt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ht},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ht}},envmap:{envMap:{value:null},envMapRotation:{value:new Ht},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ht}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ht}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ht},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ht},normalScale:{value:new gt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ht},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ht}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ht}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ht}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new qt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0},uvTransform:{value:new Ht}},sprite:{diffuse:{value:new qt(16777215)},opacity:{value:1},center:{value:new gt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ht},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0}}},en={basic:{uniforms:Ce([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.fog]),vertexShader:Wt.meshbasic_vert,fragmentShader:Wt.meshbasic_frag},lambert:{uniforms:Ce([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,ct.lights,{emissive:{value:new qt(0)}}]),vertexShader:Wt.meshlambert_vert,fragmentShader:Wt.meshlambert_frag},phong:{uniforms:Ce([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,ct.lights,{emissive:{value:new qt(0)},specular:{value:new qt(1118481)},shininess:{value:30}}]),vertexShader:Wt.meshphong_vert,fragmentShader:Wt.meshphong_frag},standard:{uniforms:Ce([ct.common,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.roughnessmap,ct.metalnessmap,ct.fog,ct.lights,{emissive:{value:new qt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag},toon:{uniforms:Ce([ct.common,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.gradientmap,ct.fog,ct.lights,{emissive:{value:new qt(0)}}]),vertexShader:Wt.meshtoon_vert,fragmentShader:Wt.meshtoon_frag},matcap:{uniforms:Ce([ct.common,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,{matcap:{value:null}}]),vertexShader:Wt.meshmatcap_vert,fragmentShader:Wt.meshmatcap_frag},points:{uniforms:Ce([ct.points,ct.fog]),vertexShader:Wt.points_vert,fragmentShader:Wt.points_frag},dashed:{uniforms:Ce([ct.common,ct.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Wt.linedashed_vert,fragmentShader:Wt.linedashed_frag},depth:{uniforms:Ce([ct.common,ct.displacementmap]),vertexShader:Wt.depth_vert,fragmentShader:Wt.depth_frag},normal:{uniforms:Ce([ct.common,ct.bumpmap,ct.normalmap,ct.displacementmap,{opacity:{value:1}}]),vertexShader:Wt.meshnormal_vert,fragmentShader:Wt.meshnormal_frag},sprite:{uniforms:Ce([ct.sprite,ct.fog]),vertexShader:Wt.sprite_vert,fragmentShader:Wt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ht},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Wt.background_vert,fragmentShader:Wt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ht}},vertexShader:Wt.backgroundCube_vert,fragmentShader:Wt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Wt.cube_vert,fragmentShader:Wt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Wt.equirect_vert,fragmentShader:Wt.equirect_frag},distanceRGBA:{uniforms:Ce([ct.common,ct.displacementmap,{referencePosition:{value:new T},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Wt.distanceRGBA_vert,fragmentShader:Wt.distanceRGBA_frag},shadow:{uniforms:Ce([ct.lights,ct.fog,{color:{value:new qt(0)},opacity:{value:1}}]),vertexShader:Wt.shadow_vert,fragmentShader:Wt.shadow_frag}};en.physical={uniforms:Ce([en.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ht},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ht},clearcoatNormalScale:{value:new gt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ht},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ht},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ht},sheen:{value:0},sheenColor:{value:new qt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ht},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ht},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ht},transmissionSamplerSize:{value:new gt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ht},attenuationDistance:{value:0},attenuationColor:{value:new qt(0)},specularColor:{value:new qt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ht},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ht},anisotropyVector:{value:new gt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ht}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag};const gs={r:0,b:0,g:0},Gn=new on,Wu=new le;function Xu(i,t,e,n,s,o,r){const a=new qt(0);let c=o===!0?0:1,l,h,u=null,d=0,p=null;function m(M){let y=M.isScene===!0?M.background:null;return y&&y.isTexture&&(y=(M.backgroundBlurriness>0?e:t).get(y)),y}function _(M){let y=!1;const v=m(M);v===null?f(a,c):v&&v.isColor&&(f(v,1),y=!0);const D=i.xr.getEnvironmentBlendMode();D==="additive"?n.buffers.color.setClear(0,0,0,1,r):D==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(i.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(M,y){const v=m(y);v&&(v.isCubeTexture||v.mapping===Ns)?(h===void 0&&(h=new E(new Rt(1,1,1),new Fn({name:"BackgroundCubeMaterial",uniforms:Ai(en.backgroundCube.uniforms),vertexShader:en.backgroundCube.vertexShader,fragmentShader:en.backgroundCube.fragmentShader,side:Ne,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(D,P,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Gn.copy(y.backgroundRotation),Gn.x*=-1,Gn.y*=-1,Gn.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Gn.y*=-1,Gn.z*=-1),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Wu.makeRotationFromEuler(Gn)),h.material.toneMapped=Zt.getTransfer(v.colorSpace)!==ne,(u!==v||d!==v.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,u=v,d=v.version,p=i.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new E(new Mn(2,2),new Fn({name:"BackgroundMaterial",uniforms:Ai(en.background.uniforms),vertexShader:en.background.vertexShader,fragmentShader:en.background.fragmentShader,side:Nn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=Zt.getTransfer(v.colorSpace)!==ne,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||d!==v.version||p!==i.toneMapping)&&(l.material.needsUpdate=!0,u=v,d=v.version,p=i.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function f(M,y){M.getRGB(gs,Sc(i)),n.buffers.color.setClear(gs.r,gs.g,gs.b,y,r)}return{getClearColor:function(){return a},setClearColor:function(M,y=1){a.set(M),c=y,f(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(M){c=M,f(a,c)},render:_,addToRenderList:g}}function qu(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let o=s,r=!1;function a(x,C,O,B,Y){let W=!1;const X=u(B,O,C);o!==X&&(o=X,l(o.object)),W=p(x,B,O,Y),W&&m(x,B,O,Y),Y!==null&&t.update(Y,i.ELEMENT_ARRAY_BUFFER),(W||r)&&(r=!1,v(x,C,O,B),Y!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(Y).buffer))}function c(){return i.createVertexArray()}function l(x){return i.bindVertexArray(x)}function h(x){return i.deleteVertexArray(x)}function u(x,C,O){const B=O.wireframe===!0;let Y=n[x.id];Y===void 0&&(Y={},n[x.id]=Y);let W=Y[C.id];W===void 0&&(W={},Y[C.id]=W);let X=W[B];return X===void 0&&(X=d(c()),W[B]=X),X}function d(x){const C=[],O=[],B=[];for(let Y=0;Y<e;Y++)C[Y]=0,O[Y]=0,B[Y]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:O,attributeDivisors:B,object:x,attributes:{},index:null}}function p(x,C,O,B){const Y=o.attributes,W=C.attributes;let X=0;const Q=O.getAttributes();for(const V in Q)if(Q[V].location>=0){const it=Y[V];let at=W[V];if(at===void 0&&(V==="instanceMatrix"&&x.instanceMatrix&&(at=x.instanceMatrix),V==="instanceColor"&&x.instanceColor&&(at=x.instanceColor)),it===void 0||it.attribute!==at||at&&it.data!==at.data)return!0;X++}return o.attributesNum!==X||o.index!==B}function m(x,C,O,B){const Y={},W=C.attributes;let X=0;const Q=O.getAttributes();for(const V in Q)if(Q[V].location>=0){let it=W[V];it===void 0&&(V==="instanceMatrix"&&x.instanceMatrix&&(it=x.instanceMatrix),V==="instanceColor"&&x.instanceColor&&(it=x.instanceColor));const at={};at.attribute=it,it&&it.data&&(at.data=it.data),Y[V]=at,X++}o.attributes=Y,o.attributesNum=X,o.index=B}function _(){const x=o.newAttributes;for(let C=0,O=x.length;C<O;C++)x[C]=0}function g(x){f(x,0)}function f(x,C){const O=o.newAttributes,B=o.enabledAttributes,Y=o.attributeDivisors;O[x]=1,B[x]===0&&(i.enableVertexAttribArray(x),B[x]=1),Y[x]!==C&&(i.vertexAttribDivisor(x,C),Y[x]=C)}function M(){const x=o.newAttributes,C=o.enabledAttributes;for(let O=0,B=C.length;O<B;O++)C[O]!==x[O]&&(i.disableVertexAttribArray(O),C[O]=0)}function y(x,C,O,B,Y,W,X){X===!0?i.vertexAttribIPointer(x,C,O,Y,W):i.vertexAttribPointer(x,C,O,B,Y,W)}function v(x,C,O,B){_();const Y=B.attributes,W=O.getAttributes(),X=C.defaultAttributeValues;for(const Q in W){const V=W[Q];if(V.location>=0){let tt=Y[Q];if(tt===void 0&&(Q==="instanceMatrix"&&x.instanceMatrix&&(tt=x.instanceMatrix),Q==="instanceColor"&&x.instanceColor&&(tt=x.instanceColor)),tt!==void 0){const it=tt.normalized,at=tt.itemSize,wt=t.get(tt);if(wt===void 0)continue;const At=wt.buffer,k=wt.type,K=wt.bytesPerElement,J=k===i.INT||k===i.UNSIGNED_INT||tt.gpuType===xr;if(tt.isInterleavedBufferAttribute){const $=tt.data,vt=$.stride,It=tt.offset;if($.isInstancedInterleavedBuffer){for(let Ut=0;Ut<V.locationSize;Ut++)f(V.location+Ut,$.meshPerAttribute);x.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let Ut=0;Ut<V.locationSize;Ut++)g(V.location+Ut);i.bindBuffer(i.ARRAY_BUFFER,At);for(let Ut=0;Ut<V.locationSize;Ut++)y(V.location+Ut,at/V.locationSize,k,it,vt*K,(It+at/V.locationSize*Ut)*K,J)}else{if(tt.isInstancedBufferAttribute){for(let $=0;$<V.locationSize;$++)f(V.location+$,tt.meshPerAttribute);x.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let $=0;$<V.locationSize;$++)g(V.location+$);i.bindBuffer(i.ARRAY_BUFFER,At);for(let $=0;$<V.locationSize;$++)y(V.location+$,at/V.locationSize,k,it,at*K,at/V.locationSize*$*K,J)}}else if(X!==void 0){const it=X[Q];if(it!==void 0)switch(it.length){case 2:i.vertexAttrib2fv(V.location,it);break;case 3:i.vertexAttrib3fv(V.location,it);break;case 4:i.vertexAttrib4fv(V.location,it);break;default:i.vertexAttrib1fv(V.location,it)}}}}M()}function D(){I();for(const x in n){const C=n[x];for(const O in C){const B=C[O];for(const Y in B)h(B[Y].object),delete B[Y];delete C[O]}delete n[x]}}function P(x){if(n[x.id]===void 0)return;const C=n[x.id];for(const O in C){const B=C[O];for(const Y in B)h(B[Y].object),delete B[Y];delete C[O]}delete n[x.id]}function A(x){for(const C in n){const O=n[C];if(O[x.id]===void 0)continue;const B=O[x.id];for(const Y in B)h(B[Y].object),delete B[Y];delete O[x.id]}}function I(){S(),r=!0,o!==s&&(o=s,l(o.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:I,resetDefaultState:S,dispose:D,releaseStatesOfGeometry:P,releaseStatesOfProgram:A,initAttributes:_,enableAttribute:g,disableUnusedAttributes:M}}function Yu(i,t,e){let n;function s(l){n=l}function o(l,h){i.drawArrays(n,l,h),e.update(h,n,1)}function r(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),e.update(h,n,u))}function a(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let p=0;for(let m=0;m<u;m++)p+=h[m];e.update(p,n,1)}function c(l,h,u,d){if(u===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<l.length;m++)r(l[m],h[m],d[m]);else{p.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,u);let m=0;for(let _=0;_<u;_++)m+=h[_]*d[_];e.update(m,n,1)}}this.setMode=s,this.render=o,this.renderInstances=r,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function ju(i,t,e,n){let s;function o(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function r(A){return!(A!==Ze&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){const I=A===qi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==xn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==gn&&!I)}function c(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),D=m>0,P=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:c,textureFormatReadable:r,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:g,maxAttributes:f,maxVertexUniforms:M,maxVaryings:y,maxFragmentUniforms:v,vertexTextures:D,maxSamples:P}}function Ku(i){const t=this;let e=null,n=0,s=!1,o=!1;const r=new Pn,a=new Ht,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const p=u.length!==0||d||n!==0||s;return s=d,n=u.length,p},this.beginShadows=function(){o=!0,h(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,p){const m=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,f=i.get(u);if(!s||m===null||m.length===0||o&&!g)o?h(null):l();else{const M=o?0:n,y=M*4;let v=f.clippingState||null;c.value=v,v=h(m,d,y,p);for(let D=0;D!==y;++D)v[D]=e[D];f.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,p,m){const _=u!==null?u.length:0;let g=null;if(_!==0){if(g=c.value,m!==!0||g===null){const f=p+_*4,M=d.matrixWorldInverse;a.getNormalMatrix(M),(g===null||g.length<f)&&(g=new Float32Array(f));for(let y=0,v=p;y!==_;++y,v+=4)r.copy(u[y]).applyMatrix4(M,a),r.normal.toArray(g,v),g[v+3]=r.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function $u(i){let t=new WeakMap;function e(r,a){return a===No?r.mapping=Si:a===Fo&&(r.mapping=Ei),r}function n(r){if(r&&r.isTexture){const a=r.mapping;if(a===No||a===Fo)if(t.has(r)){const c=t.get(r).texture;return e(c,r.mapping)}else{const c=r.image;if(c&&c.height>0){const l=new ah(c.height);return l.fromEquirectangularTexture(i,r),t.set(r,l),r.addEventListener("dispose",s),e(l.texture,r.mapping)}else return null}}return r}function s(r){const a=r.target;a.removeEventListener("dispose",s);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function o(){t=new WeakMap}return{get:n,dispose:o}}class Ac extends Ec{constructor(t=-1,e=1,n=1,s=-1,o=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=o,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,o,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let o=n-t,r=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=l*this.view.offsetX,r=o+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(o,r,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const _i=4,fa=[.125,.215,.35,.446,.526,.582],qn=20,ho=new Ac,pa=new qt;let uo=null,fo=0,po=0,mo=!1;const Wn=(1+Math.sqrt(5))/2,mi=1/Wn,ma=[new T(-Wn,mi,0),new T(Wn,mi,0),new T(-mi,0,Wn),new T(mi,0,Wn),new T(0,Wn,-mi),new T(0,Wn,mi),new T(-1,1,-1),new T(1,1,-1),new T(-1,1,1),new T(1,1,1)];class ga{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){uo=this._renderer.getRenderTarget(),fo=this._renderer.getActiveCubeFace(),po=this._renderer.getActiveMipmapLevel(),mo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const o=this._allocateTargets();return o.depthBuffer=!0,this._sceneToCubeUV(t,n,s,o),e>0&&this._blur(o,0,0,e),this._applyPMREM(o),this._cleanup(o),o}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xa(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=va(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(uo,fo,po),this._renderer.xr.enabled=mo,t.scissorTest=!1,_s(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Si||t.mapping===Ei?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),uo=this._renderer.getRenderTarget(),fo=this._renderer.getActiveCubeFace(),po=this._renderer.getActiveMipmapLevel(),mo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:nn,minFilter:nn,generateMipmaps:!1,type:qi,format:Ze,colorSpace:Ri,depthBuffer:!1},s=_a(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=_a(t,e,n);const{_lodMax:o}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Zu(o)),this._blurMaterial=Ju(o,t,e)}return s}_compileMaterial(t){const e=new E(this._lodPlanes[0],t);this._renderer.compile(e,ho)}_sceneToCubeUV(t,e,n,s){const a=new Ue(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(pa),h.toneMapping=Un,h.autoClear=!1;const p=new pe({name:"PMREM.Background",side:Ne,depthWrite:!1,depthTest:!1}),m=new E(new Rt,p);let _=!1;const g=t.background;g?g.isColor&&(p.color.copy(g),t.background=null,_=!0):(p.color.copy(pa),_=!0);for(let f=0;f<6;f++){const M=f%3;M===0?(a.up.set(0,c[f],0),a.lookAt(l[f],0,0)):M===1?(a.up.set(0,0,c[f]),a.lookAt(0,l[f],0)):(a.up.set(0,c[f],0),a.lookAt(0,0,l[f]));const y=this._cubeSize;_s(s,M*y,f>2?y:0,y,y),h.setRenderTarget(s),_&&h.render(m,a),h.render(t,a)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=g}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===Si||t.mapping===Ei;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=xa()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=va());const o=s?this._cubemapMaterial:this._equirectMaterial,r=new E(this._lodPlanes[0],o),a=o.uniforms;a.envMap.value=t;const c=this._cubeSize;_s(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(r,ho)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let o=1;o<s;o++){const r=Math.sqrt(this._sigmas[o]*this._sigmas[o]-this._sigmas[o-1]*this._sigmas[o-1]),a=ma[(s-o-1)%ma.length];this._blur(t,o-1,o,r,a)}e.autoClear=n}_blur(t,e,n,s,o){const r=this._pingPongRenderTarget;this._halfBlur(t,r,e,n,s,"latitudinal",o),this._halfBlur(r,t,n,n,s,"longitudinal",o)}_halfBlur(t,e,n,s,o,r,a){const c=this._renderer,l=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new E(this._lodPlanes[s],l),d=l.uniforms,p=this._sizeLods[n]-1,m=isFinite(o)?Math.PI/(2*p):2*Math.PI/(2*qn-1),_=o/m,g=isFinite(o)?1+Math.floor(h*_):qn;g>qn&&console.warn(`sigmaRadians, ${o}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${qn}`);const f=[];let M=0;for(let A=0;A<qn;++A){const I=A/_,S=Math.exp(-I*I/2);f.push(S),A===0?M+=S:A<g&&(M+=2*S)}for(let A=0;A<f.length;A++)f[A]=f[A]/M;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=f,d.latitudinal.value=r==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:y}=this;d.dTheta.value=m,d.mipInt.value=y-n;const v=this._sizeLods[s],D=3*v*(s>y-_i?s-y+_i:0),P=4*(this._cubeSize-v);_s(e,D,P,3*v,2*v),c.setRenderTarget(e),c.render(u,ho)}}function Zu(i){const t=[],e=[],n=[];let s=i;const o=i-_i+1+fa.length;for(let r=0;r<o;r++){const a=Math.pow(2,s);e.push(a);let c=1/a;r>i-_i?c=fa[r-i+_i-1]:r===0&&(c=0),n.push(c);const l=1/(a-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,m=6,_=3,g=2,f=1,M=new Float32Array(_*m*p),y=new Float32Array(g*m*p),v=new Float32Array(f*m*p);for(let P=0;P<p;P++){const A=P%3*2/3-1,I=P>2?0:-1,S=[A,I,0,A+2/3,I,0,A+2/3,I+1,0,A,I,0,A+2/3,I+1,0,A,I+1,0];M.set(S,_*m*P),y.set(d,g*m*P);const x=[P,P,P,P,P,P];v.set(x,f*m*P)}const D=new be;D.setAttribute("position",new We(M,_)),D.setAttribute("uv",new We(y,g)),D.setAttribute("faceIndex",new We(v,f)),t.push(D),s>_i&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function _a(i,t,e){const n=new Jn(i,t,e);return n.texture.mapping=Ns,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function _s(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Ju(i,t,e){const n=new Float32Array(qn),s=new T(0,1,0);return new Fn({name:"SphericalGaussianBlur",defines:{n:qn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ar(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function va(){return new Fn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ar(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function xa(){return new Fn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ar(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function Ar(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Qu(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===No||c===Fo,h=c===Si||c===Ei;if(l||h){let u=t.get(a);const d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new ga(i)),u=l?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const p=a.image;return l&&p&&p.height>0||h&&p&&s(p)?(e===null&&(e=new ga(i)),u=l?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",o),u.texture):null}}}return a}function s(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function o(a){const c=a.target;c.removeEventListener("dispose",o);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function r(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:r}}function tf(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&zi("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function ef(i,t,e,n){const s={},o=new WeakMap;function r(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const m in d.attributes)t.remove(d.attributes[m]);for(const m in d.morphAttributes){const _=d.morphAttributes[m];for(let g=0,f=_.length;g<f;g++)t.remove(_[g])}d.removeEventListener("dispose",r),delete s[d.id];const p=o.get(d);p&&(t.remove(p),o.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(u,d){return s[d.id]===!0||(d.addEventListener("dispose",r),s[d.id]=!0,e.memory.geometries++),d}function c(u){const d=u.attributes;for(const m in d)t.update(d[m],i.ARRAY_BUFFER);const p=u.morphAttributes;for(const m in p){const _=p[m];for(let g=0,f=_.length;g<f;g++)t.update(_[g],i.ARRAY_BUFFER)}}function l(u){const d=[],p=u.index,m=u.attributes.position;let _=0;if(p!==null){const M=p.array;_=p.version;for(let y=0,v=M.length;y<v;y+=3){const D=M[y+0],P=M[y+1],A=M[y+2];d.push(D,P,P,A,A,D)}}else if(m!==void 0){const M=m.array;_=m.version;for(let y=0,v=M.length/3-1;y<v;y+=3){const D=y+0,P=y+1,A=y+2;d.push(D,P,P,A,A,D)}}else return;const g=new(_c(d)?yc:wc)(d,1);g.version=_;const f=o.get(u);f&&t.remove(f),o.set(u,g)}function h(u){const d=o.get(u);if(d){const p=u.index;p!==null&&d.version<p.version&&l(u)}else l(u);return o.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function nf(i,t,e){let n;function s(d){n=d}let o,r;function a(d){o=d.type,r=d.bytesPerElement}function c(d,p){i.drawElements(n,p,o,d*r),e.update(p,n,1)}function l(d,p,m){m!==0&&(i.drawElementsInstanced(n,p,o,d*r,m),e.update(p,n,m))}function h(d,p,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,o,d,0,m);let g=0;for(let f=0;f<m;f++)g+=p[f];e.update(g,n,1)}function u(d,p,m,_){if(m===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let f=0;f<d.length;f++)l(d[f]/r,p[f],_[f]);else{g.multiDrawElementsInstancedWEBGL(n,p,0,o,d,0,_,0,m);let f=0;for(let M=0;M<m;M++)f+=p[M]*_[M];e.update(f,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function sf(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(o,r,a){switch(e.calls++,r){case i.TRIANGLES:e.triangles+=a*(o/3);break;case i.LINES:e.lines+=a*(o/2);break;case i.LINE_STRIP:e.lines+=a*(o-1);break;case i.LINE_LOOP:e.lines+=a*o;break;case i.POINTS:e.points+=a*o;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function of(i,t,e){const n=new WeakMap,s=new se;function o(r,a,c){const l=r.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(a);if(d===void 0||d.count!==u){let x=function(){I.dispose(),n.delete(a),a.removeEventListener("dispose",x)};var p=x;d!==void 0&&d.texture.dispose();const m=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,f=a.morphAttributes.position||[],M=a.morphAttributes.normal||[],y=a.morphAttributes.color||[];let v=0;m===!0&&(v=1),_===!0&&(v=2),g===!0&&(v=3);let D=a.attributes.position.count*v,P=1;D>t.maxTextureSize&&(P=Math.ceil(D/t.maxTextureSize),D=t.maxTextureSize);const A=new Float32Array(D*P*4*u),I=new xc(A,D,P,u);I.type=gn,I.needsUpdate=!0;const S=v*4;for(let C=0;C<u;C++){const O=f[C],B=M[C],Y=y[C],W=D*P*4*C;for(let X=0;X<O.count;X++){const Q=X*S;m===!0&&(s.fromBufferAttribute(O,X),A[W+Q+0]=s.x,A[W+Q+1]=s.y,A[W+Q+2]=s.z,A[W+Q+3]=0),_===!0&&(s.fromBufferAttribute(B,X),A[W+Q+4]=s.x,A[W+Q+5]=s.y,A[W+Q+6]=s.z,A[W+Q+7]=0),g===!0&&(s.fromBufferAttribute(Y,X),A[W+Q+8]=s.x,A[W+Q+9]=s.y,A[W+Q+10]=s.z,A[W+Q+11]=Y.itemSize===4?s.w:1)}}d={count:u,texture:I,size:new gt(D,P)},n.set(a,d),a.addEventListener("dispose",x)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",r.morphTexture,e);else{let m=0;for(let g=0;g<l.length;g++)m+=l[g];const _=a.morphTargetsRelative?1:1-m;c.getUniforms().setValue(i,"morphTargetBaseInfluence",_),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:o}}function rf(i,t,e,n){let s=new WeakMap;function o(c){const l=n.render.frame,h=c.geometry,u=t.get(c,h);if(s.get(u)!==l&&(t.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return u}function r(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:o,dispose:r}}class Rc extends Fe{constructor(t,e,n,s,o,r,a,c,l,h=Mi){if(h!==Mi&&h!==Ti)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Mi&&(n=Zn),n===void 0&&h===Ti&&(n=bi),super(null,s,o,r,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Qe,this.minFilter=c!==void 0?c:Qe,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const Cc=new Fe,Ma=new Rc(1,1),Pc=new xc,Ic=new Xl,Dc=new bc,wa=[],ya=[],Sa=new Float32Array(16),Ea=new Float32Array(9),ba=new Float32Array(4);function Pi(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let o=wa[s];if(o===void 0&&(o=new Float32Array(s),wa[s]=o),t!==0){n.toArray(o,0);for(let r=1,a=0;r!==t;++r)a+=e,i[r].toArray(o,a)}return o}function ve(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function xe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function zs(i,t){let e=ya[t];e===void 0&&(e=new Int32Array(t),ya[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function af(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function cf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ve(e,t))return;i.uniform2fv(this.addr,t),xe(e,t)}}function lf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ve(e,t))return;i.uniform3fv(this.addr,t),xe(e,t)}}function hf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ve(e,t))return;i.uniform4fv(this.addr,t),xe(e,t)}}function df(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ve(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),xe(e,t)}else{if(ve(e,n))return;ba.set(n),i.uniformMatrix2fv(this.addr,!1,ba),xe(e,n)}}function uf(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ve(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),xe(e,t)}else{if(ve(e,n))return;Ea.set(n),i.uniformMatrix3fv(this.addr,!1,Ea),xe(e,n)}}function ff(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ve(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),xe(e,t)}else{if(ve(e,n))return;Sa.set(n),i.uniformMatrix4fv(this.addr,!1,Sa),xe(e,n)}}function pf(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function mf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ve(e,t))return;i.uniform2iv(this.addr,t),xe(e,t)}}function gf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ve(e,t))return;i.uniform3iv(this.addr,t),xe(e,t)}}function _f(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ve(e,t))return;i.uniform4iv(this.addr,t),xe(e,t)}}function vf(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function xf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ve(e,t))return;i.uniform2uiv(this.addr,t),xe(e,t)}}function Mf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ve(e,t))return;i.uniform3uiv(this.addr,t),xe(e,t)}}function wf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ve(e,t))return;i.uniform4uiv(this.addr,t),xe(e,t)}}function yf(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let o;this.type===i.SAMPLER_2D_SHADOW?(Ma.compareFunction=gc,o=Ma):o=Cc,e.setTexture2D(t||o,s)}function Sf(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Ic,s)}function Ef(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Dc,s)}function bf(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Pc,s)}function Tf(i){switch(i){case 5126:return af;case 35664:return cf;case 35665:return lf;case 35666:return hf;case 35674:return df;case 35675:return uf;case 35676:return ff;case 5124:case 35670:return pf;case 35667:case 35671:return mf;case 35668:case 35672:return gf;case 35669:case 35673:return _f;case 5125:return vf;case 36294:return xf;case 36295:return Mf;case 36296:return wf;case 35678:case 36198:case 36298:case 36306:case 35682:return yf;case 35679:case 36299:case 36307:return Sf;case 35680:case 36300:case 36308:case 36293:return Ef;case 36289:case 36303:case 36311:case 36292:return bf}}function Af(i,t){i.uniform1fv(this.addr,t)}function Rf(i,t){const e=Pi(t,this.size,2);i.uniform2fv(this.addr,e)}function Cf(i,t){const e=Pi(t,this.size,3);i.uniform3fv(this.addr,e)}function Pf(i,t){const e=Pi(t,this.size,4);i.uniform4fv(this.addr,e)}function If(i,t){const e=Pi(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Df(i,t){const e=Pi(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Lf(i,t){const e=Pi(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Uf(i,t){i.uniform1iv(this.addr,t)}function Nf(i,t){i.uniform2iv(this.addr,t)}function Ff(i,t){i.uniform3iv(this.addr,t)}function Of(i,t){i.uniform4iv(this.addr,t)}function Bf(i,t){i.uniform1uiv(this.addr,t)}function zf(i,t){i.uniform2uiv(this.addr,t)}function kf(i,t){i.uniform3uiv(this.addr,t)}function Hf(i,t){i.uniform4uiv(this.addr,t)}function Gf(i,t,e){const n=this.cache,s=t.length,o=zs(e,s);ve(n,o)||(i.uniform1iv(this.addr,o),xe(n,o));for(let r=0;r!==s;++r)e.setTexture2D(t[r]||Cc,o[r])}function Vf(i,t,e){const n=this.cache,s=t.length,o=zs(e,s);ve(n,o)||(i.uniform1iv(this.addr,o),xe(n,o));for(let r=0;r!==s;++r)e.setTexture3D(t[r]||Ic,o[r])}function Wf(i,t,e){const n=this.cache,s=t.length,o=zs(e,s);ve(n,o)||(i.uniform1iv(this.addr,o),xe(n,o));for(let r=0;r!==s;++r)e.setTextureCube(t[r]||Dc,o[r])}function Xf(i,t,e){const n=this.cache,s=t.length,o=zs(e,s);ve(n,o)||(i.uniform1iv(this.addr,o),xe(n,o));for(let r=0;r!==s;++r)e.setTexture2DArray(t[r]||Pc,o[r])}function qf(i){switch(i){case 5126:return Af;case 35664:return Rf;case 35665:return Cf;case 35666:return Pf;case 35674:return If;case 35675:return Df;case 35676:return Lf;case 5124:case 35670:return Uf;case 35667:case 35671:return Nf;case 35668:case 35672:return Ff;case 35669:case 35673:return Of;case 5125:return Bf;case 36294:return zf;case 36295:return kf;case 36296:return Hf;case 35678:case 36198:case 36298:case 36306:case 35682:return Gf;case 35679:case 36299:case 36307:return Vf;case 35680:case 36300:case 36308:case 36293:return Wf;case 36289:case 36303:case 36311:case 36292:return Xf}}class Yf{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Tf(e.type)}}class jf{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=qf(e.type)}}class Kf{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let o=0,r=s.length;o!==r;++o){const a=s[o];a.setValue(t,e[a.id],n)}}}const go=/(\w+)(\])?(\[|\.)?/g;function Ta(i,t){i.seq.push(t),i.map[t.id]=t}function $f(i,t,e){const n=i.name,s=n.length;for(go.lastIndex=0;;){const o=go.exec(n),r=go.lastIndex;let a=o[1];const c=o[2]==="]",l=o[3];if(c&&(a=a|0),l===void 0||l==="["&&r+2===s){Ta(e,l===void 0?new Yf(a,i,t):new jf(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new Kf(a),Ta(e,u)),e=u}}}class Cs{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const o=t.getActiveUniform(e,s),r=t.getUniformLocation(e,o.name);$f(o,r,this)}}setValue(t,e,n,s){const o=this.map[e];o!==void 0&&o.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let o=0,r=e.length;o!==r;++o){const a=e[o],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,o=t.length;s!==o;++s){const r=t[s];r.id in e&&n.push(r)}return n}}function Aa(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Zf=37297;let Jf=0;function Qf(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),o=Math.min(t+6,e.length);for(let r=s;r<o;r++){const a=r+1;n.push(`${a===t?">":" "} ${a}: ${e[r]}`)}return n.join(`
`)}const Ra=new Ht;function tp(i){Zt._getMatrix(Ra,Zt.workingColorSpace,i);const t=`mat3( ${Ra.elements.map(e=>e.toFixed(4))} )`;switch(Zt.getTransfer(i)){case Fs:return[t,"LinearTransferOETF"];case ne:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Ca(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const o=/ERROR: 0:(\d+)/.exec(s);if(o){const r=parseInt(o[1]);return e.toUpperCase()+`

`+s+`

`+Qf(i.getShaderSource(t),r)}else return s}function ep(i,t){const e=tp(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function np(i,t){let e;switch(t){case vl:e="Linear";break;case xl:e="Reinhard";break;case Ml:e="Cineon";break;case vr:e="ACESFilmic";break;case yl:e="AgX";break;case Sl:e="Neutral";break;case wl:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const vs=new T;function ip(){Zt.getLuminanceCoefficients(vs);const i=vs.x.toFixed(4),t=vs.y.toFixed(4),e=vs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function sp(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ki).join(`
`)}function op(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function rp(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const o=i.getActiveAttrib(t,s),r=o.name;let a=1;o.type===i.FLOAT_MAT2&&(a=2),o.type===i.FLOAT_MAT3&&(a=3),o.type===i.FLOAT_MAT4&&(a=4),e[r]={type:o.type,location:i.getAttribLocation(t,r),locationSize:a}}return e}function ki(i){return i!==""}function Pa(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Ia(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const ap=/^[ \t]*#include +<([\w\d./]+)>/gm;function ur(i){return i.replace(ap,lp)}const cp=new Map;function lp(i,t){let e=Wt[t];if(e===void 0){const n=cp.get(t);if(n!==void 0)e=Wt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return ur(e)}const hp=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Da(i){return i.replace(hp,dp)}function dp(i,t,e,n){let s="";for(let o=parseInt(t);o<parseInt(e);o++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return s}function La(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function up(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===ec?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===nc?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===pn&&(t="SHADOWMAP_TYPE_VSM"),t}function fp(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Si:case Ei:t="ENVMAP_TYPE_CUBE";break;case Ns:t="ENVMAP_TYPE_CUBE_UV";break}return t}function pp(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ei:t="ENVMAP_MODE_REFRACTION";break}return t}function mp(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case ic:t="ENVMAP_BLENDING_MULTIPLY";break;case gl:t="ENVMAP_BLENDING_MIX";break;case _l:t="ENVMAP_BLENDING_ADD";break}return t}function gp(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function _p(i,t,e,n){const s=i.getContext(),o=e.defines;let r=e.vertexShader,a=e.fragmentShader;const c=up(e),l=fp(e),h=pp(e),u=mp(e),d=gp(e),p=sp(e),m=op(o),_=s.createProgram();let g,f,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(ki).join(`
`),g.length>0&&(g+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(ki).join(`
`),f.length>0&&(f+=`
`)):(g=[La(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ki).join(`
`),f=[La(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Un?"#define TONE_MAPPING":"",e.toneMapping!==Un?Wt.tonemapping_pars_fragment:"",e.toneMapping!==Un?np("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Wt.colorspace_pars_fragment,ep("linearToOutputTexel",e.outputColorSpace),ip(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ki).join(`
`)),r=ur(r),r=Pa(r,e),r=Ia(r,e),a=ur(a),a=Pa(a,e),a=Ia(a,e),r=Da(r),a=Da(a),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,f=["#define varying in",e.glslVersion===qr?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===qr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const y=M+g+r,v=M+f+a,D=Aa(s,s.VERTEX_SHADER,y),P=Aa(s,s.FRAGMENT_SHADER,v);s.attachShader(_,D),s.attachShader(_,P),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function A(C){if(i.debug.checkShaderErrors){const O=s.getProgramInfoLog(_).trim(),B=s.getShaderInfoLog(D).trim(),Y=s.getShaderInfoLog(P).trim();let W=!0,X=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(W=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,D,P);else{const Q=Ca(s,D,"vertex"),V=Ca(s,P,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+O+`
`+Q+`
`+V)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):(B===""||Y==="")&&(X=!1);X&&(C.diagnostics={runnable:W,programLog:O,vertexShader:{log:B,prefix:g},fragmentShader:{log:Y,prefix:f}})}s.deleteShader(D),s.deleteShader(P),I=new Cs(s,_),S=rp(s,_)}let I;this.getUniforms=function(){return I===void 0&&A(this),I};let S;this.getAttributes=function(){return S===void 0&&A(this),S};let x=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=s.getProgramParameter(_,Zf)),x},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Jf++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=D,this.fragmentShader=P,this}let vp=0;class xp{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),o=this._getShaderStage(n),r=this._getShaderCacheForMaterial(t);return r.has(s)===!1&&(r.add(s),s.usedTimes++),r.has(o)===!1&&(r.add(o),o.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Mp(t),e.set(t,n)),n}}class Mp{constructor(t){this.id=vp++,this.code=t,this.usedTimes=0}}function wp(i,t,e,n,s,o,r){const a=new br,c=new xp,l=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures;let p=s.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return l.add(S),S===0?"uv":`uv${S}`}function g(S,x,C,O,B){const Y=O.fog,W=B.geometry,X=S.isMeshStandardMaterial?O.environment:null,Q=(S.isMeshStandardMaterial?e:t).get(S.envMap||X),V=Q&&Q.mapping===Ns?Q.image.height:null,tt=m[S.type];S.precision!==null&&(p=s.getMaxPrecision(S.precision),p!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",p,"instead."));const it=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,at=it!==void 0?it.length:0;let wt=0;W.morphAttributes.position!==void 0&&(wt=1),W.morphAttributes.normal!==void 0&&(wt=2),W.morphAttributes.color!==void 0&&(wt=3);let At,k,K,J;if(tt){const ee=en[tt];At=ee.vertexShader,k=ee.fragmentShader}else At=S.vertexShader,k=S.fragmentShader,c.update(S),K=c.getVertexShaderID(S),J=c.getFragmentShaderID(S);const $=i.getRenderTarget(),vt=i.state.buffers.depth.getReversed(),It=B.isInstancedMesh===!0,Ut=B.isBatchedMesh===!0,re=!!S.map,Xt=!!S.matcap,me=!!Q,F=!!S.aoMap,ke=!!S.lightMap,Yt=!!S.bumpMap,jt=!!S.normalMap,Lt=!!S.displacementMap,he=!!S.emissiveMap,Dt=!!S.metalnessMap,R=!!S.roughnessMap,w=S.anisotropy>0,z=S.clearcoat>0,et=S.dispersion>0,st=S.iridescence>0,Z=S.sheen>0,Ct=S.transmission>0,dt=w&&!!S.anisotropyMap,_t=z&&!!S.clearcoatMap,$t=z&&!!S.clearcoatNormalMap,ot=z&&!!S.clearcoatRoughnessMap,xt=st&&!!S.iridescenceMap,Nt=st&&!!S.iridescenceThicknessMap,Ft=Z&&!!S.sheenColorMap,Mt=Z&&!!S.sheenRoughnessMap,Kt=!!S.specularMap,Vt=!!S.specularColorMap,ae=!!S.specularIntensityMap,L=Ct&&!!S.transmissionMap,ht=Ct&&!!S.thicknessMap,q=!!S.gradientMap,nt=!!S.alphaMap,mt=S.alphaTest>0,ft=!!S.alphaHash,zt=!!S.extensions;let fe=Un;S.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(fe=i.toneMapping);const Te={shaderID:tt,shaderType:S.type,shaderName:S.name,vertexShader:At,fragmentShader:k,defines:S.defines,customVertexShaderID:K,customFragmentShaderID:J,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:p,batching:Ut,batchingColor:Ut&&B._colorsTexture!==null,instancing:It,instancingColor:It&&B.instanceColor!==null,instancingMorph:It&&B.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:$===null?i.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:Ri,alphaToCoverage:!!S.alphaToCoverage,map:re,matcap:Xt,envMap:me,envMapMode:me&&Q.mapping,envMapCubeUVHeight:V,aoMap:F,lightMap:ke,bumpMap:Yt,normalMap:jt,displacementMap:d&&Lt,emissiveMap:he,normalMapObjectSpace:jt&&S.normalMapType===Al,normalMapTangentSpace:jt&&S.normalMapType===mc,metalnessMap:Dt,roughnessMap:R,anisotropy:w,anisotropyMap:dt,clearcoat:z,clearcoatMap:_t,clearcoatNormalMap:$t,clearcoatRoughnessMap:ot,dispersion:et,iridescence:st,iridescenceMap:xt,iridescenceThicknessMap:Nt,sheen:Z,sheenColorMap:Ft,sheenRoughnessMap:Mt,specularMap:Kt,specularColorMap:Vt,specularIntensityMap:ae,transmission:Ct,transmissionMap:L,thicknessMap:ht,gradientMap:q,opaque:S.transparent===!1&&S.blending===xi&&S.alphaToCoverage===!1,alphaMap:nt,alphaTest:mt,alphaHash:ft,combine:S.combine,mapUv:re&&_(S.map.channel),aoMapUv:F&&_(S.aoMap.channel),lightMapUv:ke&&_(S.lightMap.channel),bumpMapUv:Yt&&_(S.bumpMap.channel),normalMapUv:jt&&_(S.normalMap.channel),displacementMapUv:Lt&&_(S.displacementMap.channel),emissiveMapUv:he&&_(S.emissiveMap.channel),metalnessMapUv:Dt&&_(S.metalnessMap.channel),roughnessMapUv:R&&_(S.roughnessMap.channel),anisotropyMapUv:dt&&_(S.anisotropyMap.channel),clearcoatMapUv:_t&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:$t&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ot&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:xt&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:Nt&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:Ft&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:Mt&&_(S.sheenRoughnessMap.channel),specularMapUv:Kt&&_(S.specularMap.channel),specularColorMapUv:Vt&&_(S.specularColorMap.channel),specularIntensityMapUv:ae&&_(S.specularIntensityMap.channel),transmissionMapUv:L&&_(S.transmissionMap.channel),thicknessMapUv:ht&&_(S.thicknessMap.channel),alphaMapUv:nt&&_(S.alphaMap.channel),vertexTangents:!!W.attributes.tangent&&(jt||w),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!W.attributes.uv&&(re||nt),fog:!!Y,useFog:S.fog===!0,fogExp2:!!Y&&Y.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:vt,skinning:B.isSkinnedMesh===!0,morphTargets:W.morphAttributes.position!==void 0,morphNormals:W.morphAttributes.normal!==void 0,morphColors:W.morphAttributes.color!==void 0,morphTargetsCount:at,morphTextureStride:wt,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:fe,decodeVideoTexture:re&&S.map.isVideoTexture===!0&&Zt.getTransfer(S.map.colorSpace)===ne,decodeVideoTextureEmissive:he&&S.emissiveMap.isVideoTexture===!0&&Zt.getTransfer(S.emissiveMap.colorSpace)===ne,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===we,flipSided:S.side===Ne,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:zt&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(zt&&S.extensions.multiDraw===!0||Ut)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return Te.vertexUv1s=l.has(1),Te.vertexUv2s=l.has(2),Te.vertexUv3s=l.has(3),l.clear(),Te}function f(S){const x=[];if(S.shaderID?x.push(S.shaderID):(x.push(S.customVertexShaderID),x.push(S.customFragmentShaderID)),S.defines!==void 0)for(const C in S.defines)x.push(C),x.push(S.defines[C]);return S.isRawShaderMaterial===!1&&(M(x,S),y(x,S),x.push(i.outputColorSpace)),x.push(S.customProgramCacheKey),x.join()}function M(S,x){S.push(x.precision),S.push(x.outputColorSpace),S.push(x.envMapMode),S.push(x.envMapCubeUVHeight),S.push(x.mapUv),S.push(x.alphaMapUv),S.push(x.lightMapUv),S.push(x.aoMapUv),S.push(x.bumpMapUv),S.push(x.normalMapUv),S.push(x.displacementMapUv),S.push(x.emissiveMapUv),S.push(x.metalnessMapUv),S.push(x.roughnessMapUv),S.push(x.anisotropyMapUv),S.push(x.clearcoatMapUv),S.push(x.clearcoatNormalMapUv),S.push(x.clearcoatRoughnessMapUv),S.push(x.iridescenceMapUv),S.push(x.iridescenceThicknessMapUv),S.push(x.sheenColorMapUv),S.push(x.sheenRoughnessMapUv),S.push(x.specularMapUv),S.push(x.specularColorMapUv),S.push(x.specularIntensityMapUv),S.push(x.transmissionMapUv),S.push(x.thicknessMapUv),S.push(x.combine),S.push(x.fogExp2),S.push(x.sizeAttenuation),S.push(x.morphTargetsCount),S.push(x.morphAttributeCount),S.push(x.numDirLights),S.push(x.numPointLights),S.push(x.numSpotLights),S.push(x.numSpotLightMaps),S.push(x.numHemiLights),S.push(x.numRectAreaLights),S.push(x.numDirLightShadows),S.push(x.numPointLightShadows),S.push(x.numSpotLightShadows),S.push(x.numSpotLightShadowsWithMaps),S.push(x.numLightProbes),S.push(x.shadowMapType),S.push(x.toneMapping),S.push(x.numClippingPlanes),S.push(x.numClipIntersection),S.push(x.depthPacking)}function y(S,x){a.disableAll(),x.supportsVertexTextures&&a.enable(0),x.instancing&&a.enable(1),x.instancingColor&&a.enable(2),x.instancingMorph&&a.enable(3),x.matcap&&a.enable(4),x.envMap&&a.enable(5),x.normalMapObjectSpace&&a.enable(6),x.normalMapTangentSpace&&a.enable(7),x.clearcoat&&a.enable(8),x.iridescence&&a.enable(9),x.alphaTest&&a.enable(10),x.vertexColors&&a.enable(11),x.vertexAlphas&&a.enable(12),x.vertexUv1s&&a.enable(13),x.vertexUv2s&&a.enable(14),x.vertexUv3s&&a.enable(15),x.vertexTangents&&a.enable(16),x.anisotropy&&a.enable(17),x.alphaHash&&a.enable(18),x.batching&&a.enable(19),x.dispersion&&a.enable(20),x.batchingColor&&a.enable(21),S.push(a.mask),a.disableAll(),x.fog&&a.enable(0),x.useFog&&a.enable(1),x.flatShading&&a.enable(2),x.logarithmicDepthBuffer&&a.enable(3),x.reverseDepthBuffer&&a.enable(4),x.skinning&&a.enable(5),x.morphTargets&&a.enable(6),x.morphNormals&&a.enable(7),x.morphColors&&a.enable(8),x.premultipliedAlpha&&a.enable(9),x.shadowMapEnabled&&a.enable(10),x.doubleSided&&a.enable(11),x.flipSided&&a.enable(12),x.useDepthPacking&&a.enable(13),x.dithering&&a.enable(14),x.transmission&&a.enable(15),x.sheen&&a.enable(16),x.opaque&&a.enable(17),x.pointsUvs&&a.enable(18),x.decodeVideoTexture&&a.enable(19),x.decodeVideoTextureEmissive&&a.enable(20),x.alphaToCoverage&&a.enable(21),S.push(a.mask)}function v(S){const x=m[S.type];let C;if(x){const O=en[x];C=ih.clone(O.uniforms)}else C=S.uniforms;return C}function D(S,x){let C;for(let O=0,B=h.length;O<B;O++){const Y=h[O];if(Y.cacheKey===x){C=Y,++C.usedTimes;break}}return C===void 0&&(C=new _p(i,x,S,o),h.push(C)),C}function P(S){if(--S.usedTimes===0){const x=h.indexOf(S);h[x]=h[h.length-1],h.pop(),S.destroy()}}function A(S){c.remove(S)}function I(){c.dispose()}return{getParameters:g,getProgramCacheKey:f,getUniforms:v,acquireProgram:D,releaseProgram:P,releaseShaderCache:A,programs:h,dispose:I}}function yp(){let i=new WeakMap;function t(r){return i.has(r)}function e(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function n(r){i.delete(r)}function s(r,a,c){i.get(r)[a]=c}function o(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:o}}function Sp(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Ua(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Na(){const i=[];let t=0;const e=[],n=[],s=[];function o(){t=0,e.length=0,n.length=0,s.length=0}function r(u,d,p,m,_,g){let f=i[t];return f===void 0?(f={id:u.id,object:u,geometry:d,material:p,groupOrder:m,renderOrder:u.renderOrder,z:_,group:g},i[t]=f):(f.id=u.id,f.object=u,f.geometry=d,f.material=p,f.groupOrder=m,f.renderOrder=u.renderOrder,f.z=_,f.group=g),t++,f}function a(u,d,p,m,_,g){const f=r(u,d,p,m,_,g);p.transmission>0?n.push(f):p.transparent===!0?s.push(f):e.push(f)}function c(u,d,p,m,_,g){const f=r(u,d,p,m,_,g);p.transmission>0?n.unshift(f):p.transparent===!0?s.unshift(f):e.unshift(f)}function l(u,d){e.length>1&&e.sort(u||Sp),n.length>1&&n.sort(d||Ua),s.length>1&&s.sort(d||Ua)}function h(){for(let u=t,d=i.length;u<d;u++){const p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:o,push:a,unshift:c,finish:h,sort:l}}function Ep(){let i=new WeakMap;function t(n,s){const o=i.get(n);let r;return o===void 0?(r=new Na,i.set(n,[r])):s>=o.length?(r=new Na,o.push(r)):r=o[s],r}function e(){i=new WeakMap}return{get:t,dispose:e}}function bp(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new T,color:new qt};break;case"SpotLight":e={position:new T,direction:new T,color:new qt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new T,color:new qt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new T,skyColor:new qt,groundColor:new qt};break;case"RectAreaLight":e={color:new qt,position:new T,halfWidth:new T,halfHeight:new T};break}return i[t.id]=e,e}}}function Tp(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Ap=0;function Rp(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Cp(i){const t=new bp,e=Tp(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new T);const s=new T,o=new le,r=new le;function a(l){let h=0,u=0,d=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let p=0,m=0,_=0,g=0,f=0,M=0,y=0,v=0,D=0,P=0,A=0;l.sort(Rp);for(let S=0,x=l.length;S<x;S++){const C=l[S],O=C.color,B=C.intensity,Y=C.distance,W=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=O.r*B,u+=O.g*B,d+=O.b*B;else if(C.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(C.sh.coefficients[X],B);A++}else if(C.isDirectionalLight){const X=t.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const Q=C.shadow,V=e.get(C);V.shadowIntensity=Q.intensity,V.shadowBias=Q.bias,V.shadowNormalBias=Q.normalBias,V.shadowRadius=Q.radius,V.shadowMapSize=Q.mapSize,n.directionalShadow[p]=V,n.directionalShadowMap[p]=W,n.directionalShadowMatrix[p]=C.shadow.matrix,M++}n.directional[p]=X,p++}else if(C.isSpotLight){const X=t.get(C);X.position.setFromMatrixPosition(C.matrixWorld),X.color.copy(O).multiplyScalar(B),X.distance=Y,X.coneCos=Math.cos(C.angle),X.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),X.decay=C.decay,n.spot[_]=X;const Q=C.shadow;if(C.map&&(n.spotLightMap[D]=C.map,D++,Q.updateMatrices(C),C.castShadow&&P++),n.spotLightMatrix[_]=Q.matrix,C.castShadow){const V=e.get(C);V.shadowIntensity=Q.intensity,V.shadowBias=Q.bias,V.shadowNormalBias=Q.normalBias,V.shadowRadius=Q.radius,V.shadowMapSize=Q.mapSize,n.spotShadow[_]=V,n.spotShadowMap[_]=W,v++}_++}else if(C.isRectAreaLight){const X=t.get(C);X.color.copy(O).multiplyScalar(B),X.halfWidth.set(C.width*.5,0,0),X.halfHeight.set(0,C.height*.5,0),n.rectArea[g]=X,g++}else if(C.isPointLight){const X=t.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity),X.distance=C.distance,X.decay=C.decay,C.castShadow){const Q=C.shadow,V=e.get(C);V.shadowIntensity=Q.intensity,V.shadowBias=Q.bias,V.shadowNormalBias=Q.normalBias,V.shadowRadius=Q.radius,V.shadowMapSize=Q.mapSize,V.shadowCameraNear=Q.camera.near,V.shadowCameraFar=Q.camera.far,n.pointShadow[m]=V,n.pointShadowMap[m]=W,n.pointShadowMatrix[m]=C.shadow.matrix,y++}n.point[m]=X,m++}else if(C.isHemisphereLight){const X=t.get(C);X.skyColor.copy(C.color).multiplyScalar(B),X.groundColor.copy(C.groundColor).multiplyScalar(B),n.hemi[f]=X,f++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ct.LTC_FLOAT_1,n.rectAreaLTC2=ct.LTC_FLOAT_2):(n.rectAreaLTC1=ct.LTC_HALF_1,n.rectAreaLTC2=ct.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const I=n.hash;(I.directionalLength!==p||I.pointLength!==m||I.spotLength!==_||I.rectAreaLength!==g||I.hemiLength!==f||I.numDirectionalShadows!==M||I.numPointShadows!==y||I.numSpotShadows!==v||I.numSpotMaps!==D||I.numLightProbes!==A)&&(n.directional.length=p,n.spot.length=_,n.rectArea.length=g,n.point.length=m,n.hemi.length=f,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=v+D-P,n.spotLightMap.length=D,n.numSpotLightShadowsWithMaps=P,n.numLightProbes=A,I.directionalLength=p,I.pointLength=m,I.spotLength=_,I.rectAreaLength=g,I.hemiLength=f,I.numDirectionalShadows=M,I.numPointShadows=y,I.numSpotShadows=v,I.numSpotMaps=D,I.numLightProbes=A,n.version=Ap++)}function c(l,h){let u=0,d=0,p=0,m=0,_=0;const g=h.matrixWorldInverse;for(let f=0,M=l.length;f<M;f++){const y=l[f];if(y.isDirectionalLight){const v=n.directional[u];v.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(g),u++}else if(y.isSpotLight){const v=n.spot[p];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(g),v.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(g),p++}else if(y.isRectAreaLight){const v=n.rectArea[m];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(g),r.identity(),o.copy(y.matrixWorld),o.premultiply(g),r.extractRotation(o),v.halfWidth.set(y.width*.5,0,0),v.halfHeight.set(0,y.height*.5,0),v.halfWidth.applyMatrix4(r),v.halfHeight.applyMatrix4(r),m++}else if(y.isPointLight){const v=n.point[d];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(g),d++}else if(y.isHemisphereLight){const v=n.hemi[_];v.direction.setFromMatrixPosition(y.matrixWorld),v.direction.transformDirection(g),_++}}}return{setup:a,setupView:c,state:n}}function Fa(i){const t=new Cp(i),e=[],n=[];function s(h){l.camera=h,e.length=0,n.length=0}function o(h){e.push(h)}function r(h){n.push(h)}function a(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:o,pushShadow:r}}function Pp(i){let t=new WeakMap;function e(s,o=0){const r=t.get(s);let a;return r===void 0?(a=new Fa(i),t.set(s,[a])):o>=r.length?(a=new Fa(i),r.push(a)):a=r[o],a}function n(){t=new WeakMap}return{get:e,dispose:n}}class Ip extends Ci{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=bl,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Dp extends Ci{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Lp=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Up=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Np(i,t,e){let n=new Tr;const s=new gt,o=new gt,r=new se,a=new Ip({depthPacking:Tl}),c=new Dp,l={},h=e.maxTextureSize,u={[Nn]:Ne,[Ne]:Nn,[we]:we},d=new Fn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new gt},radius:{value:4}},vertexShader:Lp,fragmentShader:Up}),p=d.clone();p.defines.HORIZONTAL_PASS=1;const m=new be;m.setAttribute("position",new We(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new E(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ec;let f=this.type;this.render=function(P,A,I){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||P.length===0)return;const S=i.getRenderTarget(),x=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),O=i.state;O.setBlending(Ln),O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);const B=f!==pn&&this.type===pn,Y=f===pn&&this.type!==pn;for(let W=0,X=P.length;W<X;W++){const Q=P[W],V=Q.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);const tt=V.getFrameExtents();if(s.multiply(tt),o.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(o.x=Math.floor(h/tt.x),s.x=o.x*tt.x,V.mapSize.x=o.x),s.y>h&&(o.y=Math.floor(h/tt.y),s.y=o.y*tt.y,V.mapSize.y=o.y)),V.map===null||B===!0||Y===!0){const at=this.type!==pn?{minFilter:Qe,magFilter:Qe}:{};V.map!==null&&V.map.dispose(),V.map=new Jn(s.x,s.y,at),V.map.texture.name=Q.name+".shadowMap",V.camera.updateProjectionMatrix()}i.setRenderTarget(V.map),i.clear();const it=V.getViewportCount();for(let at=0;at<it;at++){const wt=V.getViewport(at);r.set(o.x*wt.x,o.y*wt.y,o.x*wt.z,o.y*wt.w),O.viewport(r),V.updateMatrices(Q,at),n=V.getFrustum(),v(A,I,V.camera,Q,this.type)}V.isPointLightShadow!==!0&&this.type===pn&&M(V,I),V.needsUpdate=!1}f=this.type,g.needsUpdate=!1,i.setRenderTarget(S,x,C)};function M(P,A){const I=t.update(_);d.defines.VSM_SAMPLES!==P.blurSamples&&(d.defines.VSM_SAMPLES=P.blurSamples,p.defines.VSM_SAMPLES=P.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),P.mapPass===null&&(P.mapPass=new Jn(s.x,s.y)),d.uniforms.shadow_pass.value=P.map.texture,d.uniforms.resolution.value=P.mapSize,d.uniforms.radius.value=P.radius,i.setRenderTarget(P.mapPass),i.clear(),i.renderBufferDirect(A,null,I,d,_,null),p.uniforms.shadow_pass.value=P.mapPass.texture,p.uniforms.resolution.value=P.mapSize,p.uniforms.radius.value=P.radius,i.setRenderTarget(P.map),i.clear(),i.renderBufferDirect(A,null,I,p,_,null)}function y(P,A,I,S){let x=null;const C=I.isPointLight===!0?P.customDistanceMaterial:P.customDepthMaterial;if(C!==void 0)x=C;else if(x=I.isPointLight===!0?c:a,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const O=x.uuid,B=A.uuid;let Y=l[O];Y===void 0&&(Y={},l[O]=Y);let W=Y[B];W===void 0&&(W=x.clone(),Y[B]=W,A.addEventListener("dispose",D)),x=W}if(x.visible=A.visible,x.wireframe=A.wireframe,S===pn?x.side=A.shadowSide!==null?A.shadowSide:A.side:x.side=A.shadowSide!==null?A.shadowSide:u[A.side],x.alphaMap=A.alphaMap,x.alphaTest=A.alphaTest,x.map=A.map,x.clipShadows=A.clipShadows,x.clippingPlanes=A.clippingPlanes,x.clipIntersection=A.clipIntersection,x.displacementMap=A.displacementMap,x.displacementScale=A.displacementScale,x.displacementBias=A.displacementBias,x.wireframeLinewidth=A.wireframeLinewidth,x.linewidth=A.linewidth,I.isPointLight===!0&&x.isMeshDistanceMaterial===!0){const O=i.properties.get(x);O.light=I}return x}function v(P,A,I,S,x){if(P.visible===!1)return;if(P.layers.test(A.layers)&&(P.isMesh||P.isLine||P.isPoints)&&(P.castShadow||P.receiveShadow&&x===pn)&&(!P.frustumCulled||n.intersectsObject(P))){P.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,P.matrixWorld);const B=t.update(P),Y=P.material;if(Array.isArray(Y)){const W=B.groups;for(let X=0,Q=W.length;X<Q;X++){const V=W[X],tt=Y[V.materialIndex];if(tt&&tt.visible){const it=y(P,tt,S,x);P.onBeforeShadow(i,P,A,I,B,it,V),i.renderBufferDirect(I,null,B,it,P,V),P.onAfterShadow(i,P,A,I,B,it,V)}}}else if(Y.visible){const W=y(P,Y,S,x);P.onBeforeShadow(i,P,A,I,B,W,null),i.renderBufferDirect(I,null,B,W,P,null),P.onAfterShadow(i,P,A,I,B,W,null)}}const O=P.children;for(let B=0,Y=O.length;B<Y;B++)v(O[B],A,I,S,x)}function D(P){P.target.removeEventListener("dispose",D);for(const I in l){const S=l[I],x=P.target.uuid;x in S&&(S[x].dispose(),delete S[x])}}}const Fp={[Ro]:Co,[Po]:Lo,[Io]:Uo,[yi]:Do,[Co]:Ro,[Lo]:Po,[Uo]:Io,[Do]:yi};function Op(i,t){function e(){let L=!1;const ht=new se;let q=null;const nt=new se(0,0,0,0);return{setMask:function(mt){q!==mt&&!L&&(i.colorMask(mt,mt,mt,mt),q=mt)},setLocked:function(mt){L=mt},setClear:function(mt,ft,zt,fe,Te){Te===!0&&(mt*=fe,ft*=fe,zt*=fe),ht.set(mt,ft,zt,fe),nt.equals(ht)===!1&&(i.clearColor(mt,ft,zt,fe),nt.copy(ht))},reset:function(){L=!1,q=null,nt.set(-1,0,0,0)}}}function n(){let L=!1,ht=!1,q=null,nt=null,mt=null;return{setReversed:function(ft){if(ht!==ft){const zt=t.get("EXT_clip_control");ht?zt.clipControlEXT(zt.LOWER_LEFT_EXT,zt.ZERO_TO_ONE_EXT):zt.clipControlEXT(zt.LOWER_LEFT_EXT,zt.NEGATIVE_ONE_TO_ONE_EXT);const fe=mt;mt=null,this.setClear(fe)}ht=ft},getReversed:function(){return ht},setTest:function(ft){ft?$(i.DEPTH_TEST):vt(i.DEPTH_TEST)},setMask:function(ft){q!==ft&&!L&&(i.depthMask(ft),q=ft)},setFunc:function(ft){if(ht&&(ft=Fp[ft]),nt!==ft){switch(ft){case Ro:i.depthFunc(i.NEVER);break;case Co:i.depthFunc(i.ALWAYS);break;case Po:i.depthFunc(i.LESS);break;case yi:i.depthFunc(i.LEQUAL);break;case Io:i.depthFunc(i.EQUAL);break;case Do:i.depthFunc(i.GEQUAL);break;case Lo:i.depthFunc(i.GREATER);break;case Uo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}nt=ft}},setLocked:function(ft){L=ft},setClear:function(ft){mt!==ft&&(ht&&(ft=1-ft),i.clearDepth(ft),mt=ft)},reset:function(){L=!1,q=null,nt=null,mt=null,ht=!1}}}function s(){let L=!1,ht=null,q=null,nt=null,mt=null,ft=null,zt=null,fe=null,Te=null;return{setTest:function(ee){L||(ee?$(i.STENCIL_TEST):vt(i.STENCIL_TEST))},setMask:function(ee){ht!==ee&&!L&&(i.stencilMask(ee),ht=ee)},setFunc:function(ee,Xe,an){(q!==ee||nt!==Xe||mt!==an)&&(i.stencilFunc(ee,Xe,an),q=ee,nt=Xe,mt=an)},setOp:function(ee,Xe,an){(ft!==ee||zt!==Xe||fe!==an)&&(i.stencilOp(ee,Xe,an),ft=ee,zt=Xe,fe=an)},setLocked:function(ee){L=ee},setClear:function(ee){Te!==ee&&(i.clearStencil(ee),Te=ee)},reset:function(){L=!1,ht=null,q=null,nt=null,mt=null,ft=null,zt=null,fe=null,Te=null}}}const o=new e,r=new n,a=new s,c=new WeakMap,l=new WeakMap;let h={},u={},d=new WeakMap,p=[],m=null,_=!1,g=null,f=null,M=null,y=null,v=null,D=null,P=null,A=new qt(0,0,0),I=0,S=!1,x=null,C=null,O=null,B=null,Y=null;const W=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let X=!1,Q=0;const V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(V)[1]),X=Q>=1):V.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),X=Q>=2);let tt=null,it={};const at=i.getParameter(i.SCISSOR_BOX),wt=i.getParameter(i.VIEWPORT),At=new se().fromArray(at),k=new se().fromArray(wt);function K(L,ht,q,nt){const mt=new Uint8Array(4),ft=i.createTexture();i.bindTexture(L,ft),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let zt=0;zt<q;zt++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D(ht,0,i.RGBA,1,1,nt,0,i.RGBA,i.UNSIGNED_BYTE,mt):i.texImage2D(ht+zt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,mt);return ft}const J={};J[i.TEXTURE_2D]=K(i.TEXTURE_2D,i.TEXTURE_2D,1),J[i.TEXTURE_CUBE_MAP]=K(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),J[i.TEXTURE_2D_ARRAY]=K(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),J[i.TEXTURE_3D]=K(i.TEXTURE_3D,i.TEXTURE_3D,1,1),o.setClear(0,0,0,1),r.setClear(1),a.setClear(0),$(i.DEPTH_TEST),r.setFunc(yi),Yt(!1),jt(Hr),$(i.CULL_FACE),F(Ln);function $(L){h[L]!==!0&&(i.enable(L),h[L]=!0)}function vt(L){h[L]!==!1&&(i.disable(L),h[L]=!1)}function It(L,ht){return u[L]!==ht?(i.bindFramebuffer(L,ht),u[L]=ht,L===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=ht),L===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=ht),!0):!1}function Ut(L,ht){let q=p,nt=!1;if(L){q=d.get(ht),q===void 0&&(q=[],d.set(ht,q));const mt=L.textures;if(q.length!==mt.length||q[0]!==i.COLOR_ATTACHMENT0){for(let ft=0,zt=mt.length;ft<zt;ft++)q[ft]=i.COLOR_ATTACHMENT0+ft;q.length=mt.length,nt=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,nt=!0);nt&&i.drawBuffers(q)}function re(L){return m!==L?(i.useProgram(L),m=L,!0):!1}const Xt={[Xn]:i.FUNC_ADD,[Qc]:i.FUNC_SUBTRACT,[tl]:i.FUNC_REVERSE_SUBTRACT};Xt[el]=i.MIN,Xt[nl]=i.MAX;const me={[il]:i.ZERO,[sl]:i.ONE,[ol]:i.SRC_COLOR,[To]:i.SRC_ALPHA,[dl]:i.SRC_ALPHA_SATURATE,[ll]:i.DST_COLOR,[al]:i.DST_ALPHA,[rl]:i.ONE_MINUS_SRC_COLOR,[Ao]:i.ONE_MINUS_SRC_ALPHA,[hl]:i.ONE_MINUS_DST_COLOR,[cl]:i.ONE_MINUS_DST_ALPHA,[ul]:i.CONSTANT_COLOR,[fl]:i.ONE_MINUS_CONSTANT_COLOR,[pl]:i.CONSTANT_ALPHA,[ml]:i.ONE_MINUS_CONSTANT_ALPHA};function F(L,ht,q,nt,mt,ft,zt,fe,Te,ee){if(L===Ln){_===!0&&(vt(i.BLEND),_=!1);return}if(_===!1&&($(i.BLEND),_=!0),L!==Jc){if(L!==g||ee!==S){if((f!==Xn||v!==Xn)&&(i.blendEquation(i.FUNC_ADD),f=Xn,v=Xn),ee)switch(L){case xi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case mn:i.blendFunc(i.ONE,i.ONE);break;case Gr:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Vr:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case xi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case mn:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Gr:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Vr:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}M=null,y=null,D=null,P=null,A.set(0,0,0),I=0,g=L,S=ee}return}mt=mt||ht,ft=ft||q,zt=zt||nt,(ht!==f||mt!==v)&&(i.blendEquationSeparate(Xt[ht],Xt[mt]),f=ht,v=mt),(q!==M||nt!==y||ft!==D||zt!==P)&&(i.blendFuncSeparate(me[q],me[nt],me[ft],me[zt]),M=q,y=nt,D=ft,P=zt),(fe.equals(A)===!1||Te!==I)&&(i.blendColor(fe.r,fe.g,fe.b,Te),A.copy(fe),I=Te),g=L,S=!1}function ke(L,ht){L.side===we?vt(i.CULL_FACE):$(i.CULL_FACE);let q=L.side===Ne;ht&&(q=!q),Yt(q),L.blending===xi&&L.transparent===!1?F(Ln):F(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),r.setFunc(L.depthFunc),r.setTest(L.depthTest),r.setMask(L.depthWrite),o.setMask(L.colorWrite);const nt=L.stencilWrite;a.setTest(nt),nt&&(a.setMask(L.stencilWriteMask),a.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),a.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),he(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?$(i.SAMPLE_ALPHA_TO_COVERAGE):vt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Yt(L){x!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),x=L)}function jt(L){L!==$c?($(i.CULL_FACE),L!==C&&(L===Hr?i.cullFace(i.BACK):L===Zc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):vt(i.CULL_FACE),C=L}function Lt(L){L!==O&&(X&&i.lineWidth(L),O=L)}function he(L,ht,q){L?($(i.POLYGON_OFFSET_FILL),(B!==ht||Y!==q)&&(i.polygonOffset(ht,q),B=ht,Y=q)):vt(i.POLYGON_OFFSET_FILL)}function Dt(L){L?$(i.SCISSOR_TEST):vt(i.SCISSOR_TEST)}function R(L){L===void 0&&(L=i.TEXTURE0+W-1),tt!==L&&(i.activeTexture(L),tt=L)}function w(L,ht,q){q===void 0&&(tt===null?q=i.TEXTURE0+W-1:q=tt);let nt=it[q];nt===void 0&&(nt={type:void 0,texture:void 0},it[q]=nt),(nt.type!==L||nt.texture!==ht)&&(tt!==q&&(i.activeTexture(q),tt=q),i.bindTexture(L,ht||J[L]),nt.type=L,nt.texture=ht)}function z(){const L=it[tt];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function et(){try{i.compressedTexImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function st(){try{i.compressedTexImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Z(){try{i.texSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ct(){try{i.texSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function dt(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function _t(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function $t(){try{i.texStorage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ot(){try{i.texStorage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function xt(){try{i.texImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Nt(){try{i.texImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ft(L){At.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),At.copy(L))}function Mt(L){k.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),k.copy(L))}function Kt(L,ht){let q=l.get(ht);q===void 0&&(q=new WeakMap,l.set(ht,q));let nt=q.get(L);nt===void 0&&(nt=i.getUniformBlockIndex(ht,L.name),q.set(L,nt))}function Vt(L,ht){const nt=l.get(ht).get(L);c.get(ht)!==nt&&(i.uniformBlockBinding(ht,nt,L.__bindingPointIndex),c.set(ht,nt))}function ae(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},tt=null,it={},u={},d=new WeakMap,p=[],m=null,_=!1,g=null,f=null,M=null,y=null,v=null,D=null,P=null,A=new qt(0,0,0),I=0,S=!1,x=null,C=null,O=null,B=null,Y=null,At.set(0,0,i.canvas.width,i.canvas.height),k.set(0,0,i.canvas.width,i.canvas.height),o.reset(),r.reset(),a.reset()}return{buffers:{color:o,depth:r,stencil:a},enable:$,disable:vt,bindFramebuffer:It,drawBuffers:Ut,useProgram:re,setBlending:F,setMaterial:ke,setFlipSided:Yt,setCullFace:jt,setLineWidth:Lt,setPolygonOffset:he,setScissorTest:Dt,activeTexture:R,bindTexture:w,unbindTexture:z,compressedTexImage2D:et,compressedTexImage3D:st,texImage2D:xt,texImage3D:Nt,updateUBOMapping:Kt,uniformBlockBinding:Vt,texStorage2D:$t,texStorage3D:ot,texSubImage2D:Z,texSubImage3D:Ct,compressedTexSubImage2D:dt,compressedTexSubImage3D:_t,scissor:Ft,viewport:Mt,reset:ae}}function Oa(i,t,e,n){const s=Bp(n);switch(e){case cc:return i*t;case hc:return i*t;case dc:return i*t*2;case uc:return i*t/s.components*s.byteLength;case yr:return i*t/s.components*s.byteLength;case fc:return i*t*2/s.components*s.byteLength;case Sr:return i*t*2/s.components*s.byteLength;case lc:return i*t*3/s.components*s.byteLength;case Ze:return i*t*4/s.components*s.byteLength;case Er:return i*t*4/s.components*s.byteLength;case Ss:case Es:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case bs:case Ts:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ko:case Go:return Math.max(i,16)*Math.max(t,8)/4;case zo:case Ho:return Math.max(i,8)*Math.max(t,8)/2;case Vo:case Wo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Xo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case qo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Yo:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case jo:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Ko:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case $o:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Zo:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Jo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Qo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case tr:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case er:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case nr:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case ir:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case sr:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case or:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case As:case rr:case ar:return Math.ceil(i/4)*Math.ceil(t/4)*16;case pc:case cr:return Math.ceil(i/4)*Math.ceil(t/4)*8;case lr:case hr:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Bp(i){switch(i){case xn:case oc:return{byteLength:1,components:1};case Wi:case rc:case qi:return{byteLength:2,components:1};case Mr:case wr:return{byteLength:2,components:4};case Zn:case xr:case gn:return{byteLength:4,components:1};case ac:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function zp(i,t,e,n,s,o,r){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new gt,h=new WeakMap;let u;const d=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,w){return p?new OffscreenCanvas(R,w):Is("canvas")}function _(R,w,z){let et=1;const st=Dt(R);if((st.width>z||st.height>z)&&(et=z/Math.max(st.width,st.height)),et<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const Z=Math.floor(et*st.width),Ct=Math.floor(et*st.height);u===void 0&&(u=m(Z,Ct));const dt=w?m(Z,Ct):u;return dt.width=Z,dt.height=Ct,dt.getContext("2d").drawImage(R,0,0,Z,Ct),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+Z+"x"+Ct+")."),dt}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),R;return R}function g(R){return R.generateMipmaps}function f(R){i.generateMipmap(R)}function M(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(R,w,z,et,st=!1){if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let Z=w;if(w===i.RED&&(z===i.FLOAT&&(Z=i.R32F),z===i.HALF_FLOAT&&(Z=i.R16F),z===i.UNSIGNED_BYTE&&(Z=i.R8)),w===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(Z=i.R8UI),z===i.UNSIGNED_SHORT&&(Z=i.R16UI),z===i.UNSIGNED_INT&&(Z=i.R32UI),z===i.BYTE&&(Z=i.R8I),z===i.SHORT&&(Z=i.R16I),z===i.INT&&(Z=i.R32I)),w===i.RG&&(z===i.FLOAT&&(Z=i.RG32F),z===i.HALF_FLOAT&&(Z=i.RG16F),z===i.UNSIGNED_BYTE&&(Z=i.RG8)),w===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&(Z=i.RG8UI),z===i.UNSIGNED_SHORT&&(Z=i.RG16UI),z===i.UNSIGNED_INT&&(Z=i.RG32UI),z===i.BYTE&&(Z=i.RG8I),z===i.SHORT&&(Z=i.RG16I),z===i.INT&&(Z=i.RG32I)),w===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),z===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),z===i.UNSIGNED_INT&&(Z=i.RGB32UI),z===i.BYTE&&(Z=i.RGB8I),z===i.SHORT&&(Z=i.RGB16I),z===i.INT&&(Z=i.RGB32I)),w===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),z===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),z===i.UNSIGNED_INT&&(Z=i.RGBA32UI),z===i.BYTE&&(Z=i.RGBA8I),z===i.SHORT&&(Z=i.RGBA16I),z===i.INT&&(Z=i.RGBA32I)),w===i.RGB&&z===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),w===i.RGBA){const Ct=st?Fs:Zt.getTransfer(et);z===i.FLOAT&&(Z=i.RGBA32F),z===i.HALF_FLOAT&&(Z=i.RGBA16F),z===i.UNSIGNED_BYTE&&(Z=Ct===ne?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function v(R,w){let z;return R?w===null||w===Zn||w===bi?z=i.DEPTH24_STENCIL8:w===gn?z=i.DEPTH32F_STENCIL8:w===Wi&&(z=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Zn||w===bi?z=i.DEPTH_COMPONENT24:w===gn?z=i.DEPTH_COMPONENT32F:w===Wi&&(z=i.DEPTH_COMPONENT16),z}function D(R,w){return g(R)===!0||R.isFramebufferTexture&&R.minFilter!==Qe&&R.minFilter!==nn?Math.log2(Math.max(w.width,w.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?w.mipmaps.length:1}function P(R){const w=R.target;w.removeEventListener("dispose",P),I(w),w.isVideoTexture&&h.delete(w)}function A(R){const w=R.target;w.removeEventListener("dispose",A),x(w)}function I(R){const w=n.get(R);if(w.__webglInit===void 0)return;const z=R.source,et=d.get(z);if(et){const st=et[w.__cacheKey];st.usedTimes--,st.usedTimes===0&&S(R),Object.keys(et).length===0&&d.delete(z)}n.remove(R)}function S(R){const w=n.get(R);i.deleteTexture(w.__webglTexture);const z=R.source,et=d.get(z);delete et[w.__cacheKey],r.memory.textures--}function x(R){const w=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let et=0;et<6;et++){if(Array.isArray(w.__webglFramebuffer[et]))for(let st=0;st<w.__webglFramebuffer[et].length;st++)i.deleteFramebuffer(w.__webglFramebuffer[et][st]);else i.deleteFramebuffer(w.__webglFramebuffer[et]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[et])}else{if(Array.isArray(w.__webglFramebuffer))for(let et=0;et<w.__webglFramebuffer.length;et++)i.deleteFramebuffer(w.__webglFramebuffer[et]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let et=0;et<w.__webglColorRenderbuffer.length;et++)w.__webglColorRenderbuffer[et]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[et]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}const z=R.textures;for(let et=0,st=z.length;et<st;et++){const Z=n.get(z[et]);Z.__webglTexture&&(i.deleteTexture(Z.__webglTexture),r.memory.textures--),n.remove(z[et])}n.remove(R)}let C=0;function O(){C=0}function B(){const R=C;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),C+=1,R}function Y(R){const w=[];return w.push(R.wrapS),w.push(R.wrapT),w.push(R.wrapR||0),w.push(R.magFilter),w.push(R.minFilter),w.push(R.anisotropy),w.push(R.internalFormat),w.push(R.format),w.push(R.type),w.push(R.generateMipmaps),w.push(R.premultiplyAlpha),w.push(R.flipY),w.push(R.unpackAlignment),w.push(R.colorSpace),w.join()}function W(R,w){const z=n.get(R);if(R.isVideoTexture&&Lt(R),R.isRenderTargetTexture===!1&&R.version>0&&z.__version!==R.version){const et=R.image;if(et===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{k(z,R,w);return}}e.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+w)}function X(R,w){const z=n.get(R);if(R.version>0&&z.__version!==R.version){k(z,R,w);return}e.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+w)}function Q(R,w){const z=n.get(R);if(R.version>0&&z.__version!==R.version){k(z,R,w);return}e.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+w)}function V(R,w){const z=n.get(R);if(R.version>0&&z.__version!==R.version){K(z,R,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+w)}const tt={[Oo]:i.REPEAT,[Yn]:i.CLAMP_TO_EDGE,[Bo]:i.MIRRORED_REPEAT},it={[Qe]:i.NEAREST,[El]:i.NEAREST_MIPMAP_NEAREST,[Ji]:i.NEAREST_MIPMAP_LINEAR,[nn]:i.LINEAR,[Gs]:i.LINEAR_MIPMAP_NEAREST,[jn]:i.LINEAR_MIPMAP_LINEAR},at={[Rl]:i.NEVER,[Ul]:i.ALWAYS,[Cl]:i.LESS,[gc]:i.LEQUAL,[Pl]:i.EQUAL,[Ll]:i.GEQUAL,[Il]:i.GREATER,[Dl]:i.NOTEQUAL};function wt(R,w){if(w.type===gn&&t.has("OES_texture_float_linear")===!1&&(w.magFilter===nn||w.magFilter===Gs||w.magFilter===Ji||w.magFilter===jn||w.minFilter===nn||w.minFilter===Gs||w.minFilter===Ji||w.minFilter===jn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,tt[w.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,tt[w.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,tt[w.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,it[w.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,it[w.minFilter]),w.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,at[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Qe||w.minFilter!==Ji&&w.minFilter!==jn||w.type===gn&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){const z=t.get("EXT_texture_filter_anisotropic");i.texParameterf(R,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function At(R,w){let z=!1;R.__webglInit===void 0&&(R.__webglInit=!0,w.addEventListener("dispose",P));const et=w.source;let st=d.get(et);st===void 0&&(st={},d.set(et,st));const Z=Y(w);if(Z!==R.__cacheKey){st[Z]===void 0&&(st[Z]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,z=!0),st[Z].usedTimes++;const Ct=st[R.__cacheKey];Ct!==void 0&&(st[R.__cacheKey].usedTimes--,Ct.usedTimes===0&&S(w)),R.__cacheKey=Z,R.__webglTexture=st[Z].texture}return z}function k(R,w,z){let et=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(et=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(et=i.TEXTURE_3D);const st=At(R,w),Z=w.source;e.bindTexture(et,R.__webglTexture,i.TEXTURE0+z);const Ct=n.get(Z);if(Z.version!==Ct.__version||st===!0){e.activeTexture(i.TEXTURE0+z);const dt=Zt.getPrimaries(Zt.workingColorSpace),_t=w.colorSpace===Dn?null:Zt.getPrimaries(w.colorSpace),$t=w.colorSpace===Dn||dt===_t?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,$t);let ot=_(w.image,!1,s.maxTextureSize);ot=he(w,ot);const xt=o.convert(w.format,w.colorSpace),Nt=o.convert(w.type);let Ft=y(w.internalFormat,xt,Nt,w.colorSpace,w.isVideoTexture);wt(et,w);let Mt;const Kt=w.mipmaps,Vt=w.isVideoTexture!==!0,ae=Ct.__version===void 0||st===!0,L=Z.dataReady,ht=D(w,ot);if(w.isDepthTexture)Ft=v(w.format===Ti,w.type),ae&&(Vt?e.texStorage2D(i.TEXTURE_2D,1,Ft,ot.width,ot.height):e.texImage2D(i.TEXTURE_2D,0,Ft,ot.width,ot.height,0,xt,Nt,null));else if(w.isDataTexture)if(Kt.length>0){Vt&&ae&&e.texStorage2D(i.TEXTURE_2D,ht,Ft,Kt[0].width,Kt[0].height);for(let q=0,nt=Kt.length;q<nt;q++)Mt=Kt[q],Vt?L&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,Mt.width,Mt.height,xt,Nt,Mt.data):e.texImage2D(i.TEXTURE_2D,q,Ft,Mt.width,Mt.height,0,xt,Nt,Mt.data);w.generateMipmaps=!1}else Vt?(ae&&e.texStorage2D(i.TEXTURE_2D,ht,Ft,ot.width,ot.height),L&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ot.width,ot.height,xt,Nt,ot.data)):e.texImage2D(i.TEXTURE_2D,0,Ft,ot.width,ot.height,0,xt,Nt,ot.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){Vt&&ae&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ht,Ft,Kt[0].width,Kt[0].height,ot.depth);for(let q=0,nt=Kt.length;q<nt;q++)if(Mt=Kt[q],w.format!==Ze)if(xt!==null)if(Vt){if(L)if(w.layerUpdates.size>0){const mt=Oa(Mt.width,Mt.height,w.format,w.type);for(const ft of w.layerUpdates){const zt=Mt.data.subarray(ft*mt/Mt.data.BYTES_PER_ELEMENT,(ft+1)*mt/Mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,ft,Mt.width,Mt.height,1,xt,zt)}w.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,Mt.width,Mt.height,ot.depth,xt,Mt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,q,Ft,Mt.width,Mt.height,ot.depth,0,Mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Vt?L&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,Mt.width,Mt.height,ot.depth,xt,Nt,Mt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,q,Ft,Mt.width,Mt.height,ot.depth,0,xt,Nt,Mt.data)}else{Vt&&ae&&e.texStorage2D(i.TEXTURE_2D,ht,Ft,Kt[0].width,Kt[0].height);for(let q=0,nt=Kt.length;q<nt;q++)Mt=Kt[q],w.format!==Ze?xt!==null?Vt?L&&e.compressedTexSubImage2D(i.TEXTURE_2D,q,0,0,Mt.width,Mt.height,xt,Mt.data):e.compressedTexImage2D(i.TEXTURE_2D,q,Ft,Mt.width,Mt.height,0,Mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Vt?L&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,Mt.width,Mt.height,xt,Nt,Mt.data):e.texImage2D(i.TEXTURE_2D,q,Ft,Mt.width,Mt.height,0,xt,Nt,Mt.data)}else if(w.isDataArrayTexture)if(Vt){if(ae&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ht,Ft,ot.width,ot.height,ot.depth),L)if(w.layerUpdates.size>0){const q=Oa(ot.width,ot.height,w.format,w.type);for(const nt of w.layerUpdates){const mt=ot.data.subarray(nt*q/ot.data.BYTES_PER_ELEMENT,(nt+1)*q/ot.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,nt,ot.width,ot.height,1,xt,Nt,mt)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ot.width,ot.height,ot.depth,xt,Nt,ot.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ft,ot.width,ot.height,ot.depth,0,xt,Nt,ot.data);else if(w.isData3DTexture)Vt?(ae&&e.texStorage3D(i.TEXTURE_3D,ht,Ft,ot.width,ot.height,ot.depth),L&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ot.width,ot.height,ot.depth,xt,Nt,ot.data)):e.texImage3D(i.TEXTURE_3D,0,Ft,ot.width,ot.height,ot.depth,0,xt,Nt,ot.data);else if(w.isFramebufferTexture){if(ae)if(Vt)e.texStorage2D(i.TEXTURE_2D,ht,Ft,ot.width,ot.height);else{let q=ot.width,nt=ot.height;for(let mt=0;mt<ht;mt++)e.texImage2D(i.TEXTURE_2D,mt,Ft,q,nt,0,xt,Nt,null),q>>=1,nt>>=1}}else if(Kt.length>0){if(Vt&&ae){const q=Dt(Kt[0]);e.texStorage2D(i.TEXTURE_2D,ht,Ft,q.width,q.height)}for(let q=0,nt=Kt.length;q<nt;q++)Mt=Kt[q],Vt?L&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,xt,Nt,Mt):e.texImage2D(i.TEXTURE_2D,q,Ft,xt,Nt,Mt);w.generateMipmaps=!1}else if(Vt){if(ae){const q=Dt(ot);e.texStorage2D(i.TEXTURE_2D,ht,Ft,q.width,q.height)}L&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,xt,Nt,ot)}else e.texImage2D(i.TEXTURE_2D,0,Ft,xt,Nt,ot);g(w)&&f(et),Ct.__version=Z.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function K(R,w,z){if(w.image.length!==6)return;const et=At(R,w),st=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+z);const Z=n.get(st);if(st.version!==Z.__version||et===!0){e.activeTexture(i.TEXTURE0+z);const Ct=Zt.getPrimaries(Zt.workingColorSpace),dt=w.colorSpace===Dn?null:Zt.getPrimaries(w.colorSpace),_t=w.colorSpace===Dn||Ct===dt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,_t);const $t=w.isCompressedTexture||w.image[0].isCompressedTexture,ot=w.image[0]&&w.image[0].isDataTexture,xt=[];for(let nt=0;nt<6;nt++)!$t&&!ot?xt[nt]=_(w.image[nt],!0,s.maxCubemapSize):xt[nt]=ot?w.image[nt].image:w.image[nt],xt[nt]=he(w,xt[nt]);const Nt=xt[0],Ft=o.convert(w.format,w.colorSpace),Mt=o.convert(w.type),Kt=y(w.internalFormat,Ft,Mt,w.colorSpace),Vt=w.isVideoTexture!==!0,ae=Z.__version===void 0||et===!0,L=st.dataReady;let ht=D(w,Nt);wt(i.TEXTURE_CUBE_MAP,w);let q;if($t){Vt&&ae&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ht,Kt,Nt.width,Nt.height);for(let nt=0;nt<6;nt++){q=xt[nt].mipmaps;for(let mt=0;mt<q.length;mt++){const ft=q[mt];w.format!==Ze?Ft!==null?Vt?L&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,mt,0,0,ft.width,ft.height,Ft,ft.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,mt,Kt,ft.width,ft.height,0,ft.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Vt?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,mt,0,0,ft.width,ft.height,Ft,Mt,ft.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,mt,Kt,ft.width,ft.height,0,Ft,Mt,ft.data)}}}else{if(q=w.mipmaps,Vt&&ae){q.length>0&&ht++;const nt=Dt(xt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ht,Kt,nt.width,nt.height)}for(let nt=0;nt<6;nt++)if(ot){Vt?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,xt[nt].width,xt[nt].height,Ft,Mt,xt[nt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,Kt,xt[nt].width,xt[nt].height,0,Ft,Mt,xt[nt].data);for(let mt=0;mt<q.length;mt++){const zt=q[mt].image[nt].image;Vt?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,mt+1,0,0,zt.width,zt.height,Ft,Mt,zt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,mt+1,Kt,zt.width,zt.height,0,Ft,Mt,zt.data)}}else{Vt?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,Ft,Mt,xt[nt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,Kt,Ft,Mt,xt[nt]);for(let mt=0;mt<q.length;mt++){const ft=q[mt];Vt?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,mt+1,0,0,Ft,Mt,ft.image[nt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,mt+1,Kt,Ft,Mt,ft.image[nt])}}}g(w)&&f(i.TEXTURE_CUBE_MAP),Z.__version=st.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function J(R,w,z,et,st,Z){const Ct=o.convert(z.format,z.colorSpace),dt=o.convert(z.type),_t=y(z.internalFormat,Ct,dt,z.colorSpace),$t=n.get(w),ot=n.get(z);if(ot.__renderTarget=w,!$t.__hasExternalTextures){const xt=Math.max(1,w.width>>Z),Nt=Math.max(1,w.height>>Z);st===i.TEXTURE_3D||st===i.TEXTURE_2D_ARRAY?e.texImage3D(st,Z,_t,xt,Nt,w.depth,0,Ct,dt,null):e.texImage2D(st,Z,_t,xt,Nt,0,Ct,dt,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),jt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,et,st,ot.__webglTexture,0,Yt(w)):(st===i.TEXTURE_2D||st>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,et,st,ot.__webglTexture,Z),e.bindFramebuffer(i.FRAMEBUFFER,null)}function $(R,w,z){if(i.bindRenderbuffer(i.RENDERBUFFER,R),w.depthBuffer){const et=w.depthTexture,st=et&&et.isDepthTexture?et.type:null,Z=v(w.stencilBuffer,st),Ct=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,dt=Yt(w);jt(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,dt,Z,w.width,w.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,dt,Z,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,Z,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ct,i.RENDERBUFFER,R)}else{const et=w.textures;for(let st=0;st<et.length;st++){const Z=et[st],Ct=o.convert(Z.format,Z.colorSpace),dt=o.convert(Z.type),_t=y(Z.internalFormat,Ct,dt,Z.colorSpace),$t=Yt(w);z&&jt(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,$t,_t,w.width,w.height):jt(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,$t,_t,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,_t,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function vt(R,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const et=n.get(w.depthTexture);et.__renderTarget=w,(!et.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),W(w.depthTexture,0);const st=et.__webglTexture,Z=Yt(w);if(w.depthTexture.format===Mi)jt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,st,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,st,0);else if(w.depthTexture.format===Ti)jt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,st,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,st,0);else throw new Error("Unknown depthTexture format")}function It(R){const w=n.get(R),z=R.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==R.depthTexture){const et=R.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),et){const st=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,et.removeEventListener("dispose",st)};et.addEventListener("dispose",st),w.__depthDisposeCallback=st}w.__boundDepthTexture=et}if(R.depthTexture&&!w.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");vt(w.__webglFramebuffer,R)}else if(z){w.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[et]),w.__webglDepthbuffer[et]===void 0)w.__webglDepthbuffer[et]=i.createRenderbuffer(),$(w.__webglDepthbuffer[et],R,!1);else{const st=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Z=w.__webglDepthbuffer[et];i.bindRenderbuffer(i.RENDERBUFFER,Z),i.framebufferRenderbuffer(i.FRAMEBUFFER,st,i.RENDERBUFFER,Z)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),$(w.__webglDepthbuffer,R,!1);else{const et=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,st=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,st),i.framebufferRenderbuffer(i.FRAMEBUFFER,et,i.RENDERBUFFER,st)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ut(R,w,z){const et=n.get(R);w!==void 0&&J(et.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&It(R)}function re(R){const w=R.texture,z=n.get(R),et=n.get(w);R.addEventListener("dispose",A);const st=R.textures,Z=R.isWebGLCubeRenderTarget===!0,Ct=st.length>1;if(Ct||(et.__webglTexture===void 0&&(et.__webglTexture=i.createTexture()),et.__version=w.version,r.memory.textures++),Z){z.__webglFramebuffer=[];for(let dt=0;dt<6;dt++)if(w.mipmaps&&w.mipmaps.length>0){z.__webglFramebuffer[dt]=[];for(let _t=0;_t<w.mipmaps.length;_t++)z.__webglFramebuffer[dt][_t]=i.createFramebuffer()}else z.__webglFramebuffer[dt]=i.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){z.__webglFramebuffer=[];for(let dt=0;dt<w.mipmaps.length;dt++)z.__webglFramebuffer[dt]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(Ct)for(let dt=0,_t=st.length;dt<_t;dt++){const $t=n.get(st[dt]);$t.__webglTexture===void 0&&($t.__webglTexture=i.createTexture(),r.memory.textures++)}if(R.samples>0&&jt(R)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let dt=0;dt<st.length;dt++){const _t=st[dt];z.__webglColorRenderbuffer[dt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[dt]);const $t=o.convert(_t.format,_t.colorSpace),ot=o.convert(_t.type),xt=y(_t.internalFormat,$t,ot,_t.colorSpace,R.isXRRenderTarget===!0),Nt=Yt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,Nt,xt,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+dt,i.RENDERBUFFER,z.__webglColorRenderbuffer[dt])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),$(z.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Z){e.bindTexture(i.TEXTURE_CUBE_MAP,et.__webglTexture),wt(i.TEXTURE_CUBE_MAP,w);for(let dt=0;dt<6;dt++)if(w.mipmaps&&w.mipmaps.length>0)for(let _t=0;_t<w.mipmaps.length;_t++)J(z.__webglFramebuffer[dt][_t],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,_t);else J(z.__webglFramebuffer[dt],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0);g(w)&&f(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ct){for(let dt=0,_t=st.length;dt<_t;dt++){const $t=st[dt],ot=n.get($t);e.bindTexture(i.TEXTURE_2D,ot.__webglTexture),wt(i.TEXTURE_2D,$t),J(z.__webglFramebuffer,R,$t,i.COLOR_ATTACHMENT0+dt,i.TEXTURE_2D,0),g($t)&&f(i.TEXTURE_2D)}e.unbindTexture()}else{let dt=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(dt=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(dt,et.__webglTexture),wt(dt,w),w.mipmaps&&w.mipmaps.length>0)for(let _t=0;_t<w.mipmaps.length;_t++)J(z.__webglFramebuffer[_t],R,w,i.COLOR_ATTACHMENT0,dt,_t);else J(z.__webglFramebuffer,R,w,i.COLOR_ATTACHMENT0,dt,0);g(w)&&f(dt),e.unbindTexture()}R.depthBuffer&&It(R)}function Xt(R){const w=R.textures;for(let z=0,et=w.length;z<et;z++){const st=w[z];if(g(st)){const Z=M(R),Ct=n.get(st).__webglTexture;e.bindTexture(Z,Ct),f(Z),e.unbindTexture()}}}const me=[],F=[];function ke(R){if(R.samples>0){if(jt(R)===!1){const w=R.textures,z=R.width,et=R.height;let st=i.COLOR_BUFFER_BIT;const Z=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ct=n.get(R),dt=w.length>1;if(dt)for(let _t=0;_t<w.length;_t++)e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let _t=0;_t<w.length;_t++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(st|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(st|=i.STENCIL_BUFFER_BIT)),dt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ct.__webglColorRenderbuffer[_t]);const $t=n.get(w[_t]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,$t,0)}i.blitFramebuffer(0,0,z,et,0,0,z,et,st,i.NEAREST),c===!0&&(me.length=0,F.length=0,me.push(i.COLOR_ATTACHMENT0+_t),R.depthBuffer&&R.resolveDepthBuffer===!1&&(me.push(Z),F.push(Z),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,F)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,me))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),dt)for(let _t=0;_t<w.length;_t++){e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.RENDERBUFFER,Ct.__webglColorRenderbuffer[_t]);const $t=n.get(w[_t]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.TEXTURE_2D,$t,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&c){const w=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function Yt(R){return Math.min(s.maxSamples,R.samples)}function jt(R){const w=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Lt(R){const w=r.render.frame;h.get(R)!==w&&(h.set(R,w),R.update())}function he(R,w){const z=R.colorSpace,et=R.format,st=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||z!==Ri&&z!==Dn&&(Zt.getTransfer(z)===ne?(et!==Ze||st!==xn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),w}function Dt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(l.width=R.naturalWidth||R.width,l.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(l.width=R.displayWidth,l.height=R.displayHeight):(l.width=R.width,l.height=R.height),l}this.allocateTextureUnit=B,this.resetTextureUnits=O,this.setTexture2D=W,this.setTexture2DArray=X,this.setTexture3D=Q,this.setTextureCube=V,this.rebindTextures=Ut,this.setupRenderTarget=re,this.updateRenderTargetMipmap=Xt,this.updateMultisampleRenderTarget=ke,this.setupDepthRenderbuffer=It,this.setupFrameBufferTexture=J,this.useMultisampledRTT=jt}function kp(i,t){function e(n,s=Dn){let o;const r=Zt.getTransfer(s);if(n===xn)return i.UNSIGNED_BYTE;if(n===Mr)return i.UNSIGNED_SHORT_4_4_4_4;if(n===wr)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ac)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===oc)return i.BYTE;if(n===rc)return i.SHORT;if(n===Wi)return i.UNSIGNED_SHORT;if(n===xr)return i.INT;if(n===Zn)return i.UNSIGNED_INT;if(n===gn)return i.FLOAT;if(n===qi)return i.HALF_FLOAT;if(n===cc)return i.ALPHA;if(n===lc)return i.RGB;if(n===Ze)return i.RGBA;if(n===hc)return i.LUMINANCE;if(n===dc)return i.LUMINANCE_ALPHA;if(n===Mi)return i.DEPTH_COMPONENT;if(n===Ti)return i.DEPTH_STENCIL;if(n===uc)return i.RED;if(n===yr)return i.RED_INTEGER;if(n===fc)return i.RG;if(n===Sr)return i.RG_INTEGER;if(n===Er)return i.RGBA_INTEGER;if(n===Ss||n===Es||n===bs||n===Ts)if(r===ne)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(n===Ss)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Es)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===bs)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ts)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(n===Ss)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Es)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===bs)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ts)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===zo||n===ko||n===Ho||n===Go)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(n===zo)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ko)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ho)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Go)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Vo||n===Wo||n===Xo)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(n===Vo||n===Wo)return r===ne?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(n===Xo)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===qo||n===Yo||n===jo||n===Ko||n===$o||n===Zo||n===Jo||n===Qo||n===tr||n===er||n===nr||n===ir||n===sr||n===or)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(n===qo)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Yo)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===jo)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ko)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===$o)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Zo)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Jo)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Qo)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===tr)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===er)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===nr)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ir)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===sr)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===or)return r===ne?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===As||n===rr||n===ar)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(n===As)return r===ne?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===rr)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ar)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===pc||n===cr||n===lr||n===hr)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(n===As)return o.COMPRESSED_RED_RGTC1_EXT;if(n===cr)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===lr)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===hr)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===bi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}class Hp extends Ue{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class ut extends ye{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Gp={type:"move"};class _o{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ut,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ut,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new T,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new T),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ut,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new T,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new T),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,o=null,r=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){r=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,n),f=this._getHandJoint(l,_);g!==null&&(f.matrix.fromArray(g.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=g.radius),f.visible=g!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,m=.005;l.inputState.pinching&&d>p+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=p-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(o=e.getPose(t.gripSpace,n),o!==null&&(c.matrix.fromArray(o.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,o.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(o.linearVelocity)):c.hasLinearVelocity=!1,o.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(o.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&o!==null&&(s=o),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Gp)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=o!==null),l!==null&&(l.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new ut;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const Vp=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Wp=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Xp{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const s=new Fe,o=t.properties.get(s);o.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Fn({vertexShader:Vp,fragmentShader:Wp,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new E(new Mn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class qp extends ti{constructor(t,e){super();const n=this;let s=null,o=1,r=null,a="local-floor",c=1,l=null,h=null,u=null,d=null,p=null,m=null;const _=new Xp,g=e.getContextAttributes();let f=null,M=null;const y=[],v=[],D=new gt;let P=null;const A=new Ue;A.viewport=new se;const I=new Ue;I.viewport=new se;const S=[A,I],x=new Hp;let C=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(k){let K=y[k];return K===void 0&&(K=new _o,y[k]=K),K.getTargetRaySpace()},this.getControllerGrip=function(k){let K=y[k];return K===void 0&&(K=new _o,y[k]=K),K.getGripSpace()},this.getHand=function(k){let K=y[k];return K===void 0&&(K=new _o,y[k]=K),K.getHandSpace()};function B(k){const K=v.indexOf(k.inputSource);if(K===-1)return;const J=y[K];J!==void 0&&(J.update(k.inputSource,k.frame,l||r),J.dispatchEvent({type:k.type,data:k.inputSource}))}function Y(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",Y),s.removeEventListener("inputsourceschange",W);for(let k=0;k<y.length;k++){const K=v[k];K!==null&&(v[k]=null,y[k].disconnect(K))}C=null,O=null,_.reset(),t.setRenderTarget(f),p=null,d=null,u=null,s=null,M=null,At.stop(),n.isPresenting=!1,t.setPixelRatio(P),t.setSize(D.width,D.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(k){o=k,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(k){a=k,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(k){l=k},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(k){if(s=k,s!==null){if(f=t.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",Y),s.addEventListener("inputsourceschange",W),g.xrCompatible!==!0&&await e.makeXRCompatible(),P=t.getPixelRatio(),t.getSize(D),s.renderState.layers===void 0){const K={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:o};p=new XRWebGLLayer(s,e,K),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new Jn(p.framebufferWidth,p.framebufferHeight,{format:Ze,type:xn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let K=null,J=null,$=null;g.depth&&($=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,K=g.stencil?Ti:Mi,J=g.stencil?bi:Zn);const vt={colorFormat:e.RGBA8,depthFormat:$,scaleFactor:o};u=new XRWebGLBinding(s,e),d=u.createProjectionLayer(vt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),M=new Jn(d.textureWidth,d.textureHeight,{format:Ze,type:xn,depthTexture:new Rc(d.textureWidth,d.textureHeight,J,void 0,void 0,void 0,void 0,void 0,void 0,K),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,r=await s.requestReferenceSpace(a),At.setContext(s),At.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function W(k){for(let K=0;K<k.removed.length;K++){const J=k.removed[K],$=v.indexOf(J);$>=0&&(v[$]=null,y[$].disconnect(J))}for(let K=0;K<k.added.length;K++){const J=k.added[K];let $=v.indexOf(J);if($===-1){for(let It=0;It<y.length;It++)if(It>=v.length){v.push(J),$=It;break}else if(v[It]===null){v[It]=J,$=It;break}if($===-1)break}const vt=y[$];vt&&vt.connect(J)}}const X=new T,Q=new T;function V(k,K,J){X.setFromMatrixPosition(K.matrixWorld),Q.setFromMatrixPosition(J.matrixWorld);const $=X.distanceTo(Q),vt=K.projectionMatrix.elements,It=J.projectionMatrix.elements,Ut=vt[14]/(vt[10]-1),re=vt[14]/(vt[10]+1),Xt=(vt[9]+1)/vt[5],me=(vt[9]-1)/vt[5],F=(vt[8]-1)/vt[0],ke=(It[8]+1)/It[0],Yt=Ut*F,jt=Ut*ke,Lt=$/(-F+ke),he=Lt*-F;if(K.matrixWorld.decompose(k.position,k.quaternion,k.scale),k.translateX(he),k.translateZ(Lt),k.matrixWorld.compose(k.position,k.quaternion,k.scale),k.matrixWorldInverse.copy(k.matrixWorld).invert(),vt[10]===-1)k.projectionMatrix.copy(K.projectionMatrix),k.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{const Dt=Ut+Lt,R=re+Lt,w=Yt-he,z=jt+($-he),et=Xt*re/R*Dt,st=me*re/R*Dt;k.projectionMatrix.makePerspective(w,z,et,st,Dt,R),k.projectionMatrixInverse.copy(k.projectionMatrix).invert()}}function tt(k,K){K===null?k.matrixWorld.copy(k.matrix):k.matrixWorld.multiplyMatrices(K.matrixWorld,k.matrix),k.matrixWorldInverse.copy(k.matrixWorld).invert()}this.updateCamera=function(k){if(s===null)return;let K=k.near,J=k.far;_.texture!==null&&(_.depthNear>0&&(K=_.depthNear),_.depthFar>0&&(J=_.depthFar)),x.near=I.near=A.near=K,x.far=I.far=A.far=J,(C!==x.near||O!==x.far)&&(s.updateRenderState({depthNear:x.near,depthFar:x.far}),C=x.near,O=x.far),A.layers.mask=k.layers.mask|2,I.layers.mask=k.layers.mask|4,x.layers.mask=A.layers.mask|I.layers.mask;const $=k.parent,vt=x.cameras;tt(x,$);for(let It=0;It<vt.length;It++)tt(vt[It],$);vt.length===2?V(x,A,I):x.projectionMatrix.copy(A.projectionMatrix),it(k,x,$)};function it(k,K,J){J===null?k.matrix.copy(K.matrixWorld):(k.matrix.copy(J.matrixWorld),k.matrix.invert(),k.matrix.multiply(K.matrixWorld)),k.matrix.decompose(k.position,k.quaternion,k.scale),k.updateMatrixWorld(!0),k.projectionMatrix.copy(K.projectionMatrix),k.projectionMatrixInverse.copy(K.projectionMatrixInverse),k.isPerspectiveCamera&&(k.fov=dr*2*Math.atan(1/k.projectionMatrix.elements[5]),k.zoom=1)}this.getCamera=function(){return x},this.getFoveation=function(){if(!(d===null&&p===null))return c},this.setFoveation=function(k){c=k,d!==null&&(d.fixedFoveation=k),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=k)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(x)};let at=null;function wt(k,K){if(h=K.getViewerPose(l||r),m=K,h!==null){const J=h.views;p!==null&&(t.setRenderTargetFramebuffer(M,p.framebuffer),t.setRenderTarget(M));let $=!1;J.length!==x.cameras.length&&(x.cameras.length=0,$=!0);for(let It=0;It<J.length;It++){const Ut=J[It];let re=null;if(p!==null)re=p.getViewport(Ut);else{const me=u.getViewSubImage(d,Ut);re=me.viewport,It===0&&(t.setRenderTargetTextures(M,me.colorTexture,d.ignoreDepthValues?void 0:me.depthStencilTexture),t.setRenderTarget(M))}let Xt=S[It];Xt===void 0&&(Xt=new Ue,Xt.layers.enable(It),Xt.viewport=new se,S[It]=Xt),Xt.matrix.fromArray(Ut.transform.matrix),Xt.matrix.decompose(Xt.position,Xt.quaternion,Xt.scale),Xt.projectionMatrix.fromArray(Ut.projectionMatrix),Xt.projectionMatrixInverse.copy(Xt.projectionMatrix).invert(),Xt.viewport.set(re.x,re.y,re.width,re.height),It===0&&(x.matrix.copy(Xt.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale)),$===!0&&x.cameras.push(Xt)}const vt=s.enabledFeatures;if(vt&&vt.includes("depth-sensing")){const It=u.getDepthInformation(J[0]);It&&It.isValid&&It.texture&&_.init(t,It,s.renderState)}}for(let J=0;J<y.length;J++){const $=v[J],vt=y[J];$!==null&&vt!==void 0&&vt.update($,K,l||r)}at&&at(k,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),m=null}const At=new Tc;At.setAnimationLoop(wt),this.setAnimationLoop=function(k){at=k},this.dispose=function(){}}}const Vn=new on,Yp=new le;function jp(i,t){function e(g,f){g.matrixAutoUpdate===!0&&g.updateMatrix(),f.value.copy(g.matrix)}function n(g,f){f.color.getRGB(g.fogColor.value,Sc(i)),f.isFog?(g.fogNear.value=f.near,g.fogFar.value=f.far):f.isFogExp2&&(g.fogDensity.value=f.density)}function s(g,f,M,y,v){f.isMeshBasicMaterial||f.isMeshLambertMaterial?o(g,f):f.isMeshToonMaterial?(o(g,f),u(g,f)):f.isMeshPhongMaterial?(o(g,f),h(g,f)):f.isMeshStandardMaterial?(o(g,f),d(g,f),f.isMeshPhysicalMaterial&&p(g,f,v)):f.isMeshMatcapMaterial?(o(g,f),m(g,f)):f.isMeshDepthMaterial?o(g,f):f.isMeshDistanceMaterial?(o(g,f),_(g,f)):f.isMeshNormalMaterial?o(g,f):f.isLineBasicMaterial?(r(g,f),f.isLineDashedMaterial&&a(g,f)):f.isPointsMaterial?c(g,f,M,y):f.isSpriteMaterial?l(g,f):f.isShadowMaterial?(g.color.value.copy(f.color),g.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function o(g,f){g.opacity.value=f.opacity,f.color&&g.diffuse.value.copy(f.color),f.emissive&&g.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(g.map.value=f.map,e(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.bumpMap&&(g.bumpMap.value=f.bumpMap,e(f.bumpMap,g.bumpMapTransform),g.bumpScale.value=f.bumpScale,f.side===Ne&&(g.bumpScale.value*=-1)),f.normalMap&&(g.normalMap.value=f.normalMap,e(f.normalMap,g.normalMapTransform),g.normalScale.value.copy(f.normalScale),f.side===Ne&&g.normalScale.value.negate()),f.displacementMap&&(g.displacementMap.value=f.displacementMap,e(f.displacementMap,g.displacementMapTransform),g.displacementScale.value=f.displacementScale,g.displacementBias.value=f.displacementBias),f.emissiveMap&&(g.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,g.emissiveMapTransform)),f.specularMap&&(g.specularMap.value=f.specularMap,e(f.specularMap,g.specularMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest);const M=t.get(f),y=M.envMap,v=M.envMapRotation;y&&(g.envMap.value=y,Vn.copy(v),Vn.x*=-1,Vn.y*=-1,Vn.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Vn.y*=-1,Vn.z*=-1),g.envMapRotation.value.setFromMatrix4(Yp.makeRotationFromEuler(Vn)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=f.reflectivity,g.ior.value=f.ior,g.refractionRatio.value=f.refractionRatio),f.lightMap&&(g.lightMap.value=f.lightMap,g.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,g.lightMapTransform)),f.aoMap&&(g.aoMap.value=f.aoMap,g.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,g.aoMapTransform))}function r(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,f.map&&(g.map.value=f.map,e(f.map,g.mapTransform))}function a(g,f){g.dashSize.value=f.dashSize,g.totalSize.value=f.dashSize+f.gapSize,g.scale.value=f.scale}function c(g,f,M,y){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.size.value=f.size*M,g.scale.value=y*.5,f.map&&(g.map.value=f.map,e(f.map,g.uvTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function l(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.rotation.value=f.rotation,f.map&&(g.map.value=f.map,e(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function h(g,f){g.specular.value.copy(f.specular),g.shininess.value=Math.max(f.shininess,1e-4)}function u(g,f){f.gradientMap&&(g.gradientMap.value=f.gradientMap)}function d(g,f){g.metalness.value=f.metalness,f.metalnessMap&&(g.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,g.metalnessMapTransform)),g.roughness.value=f.roughness,f.roughnessMap&&(g.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,g.roughnessMapTransform)),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)}function p(g,f,M){g.ior.value=f.ior,f.sheen>0&&(g.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),g.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(g.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,g.sheenColorMapTransform)),f.sheenRoughnessMap&&(g.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,g.sheenRoughnessMapTransform))),f.clearcoat>0&&(g.clearcoat.value=f.clearcoat,g.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(g.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,g.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(g.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Ne&&g.clearcoatNormalScale.value.negate())),f.dispersion>0&&(g.dispersion.value=f.dispersion),f.iridescence>0&&(g.iridescence.value=f.iridescence,g.iridescenceIOR.value=f.iridescenceIOR,g.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(g.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,g.iridescenceMapTransform)),f.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),f.transmission>0&&(g.transmission.value=f.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),f.transmissionMap&&(g.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,g.transmissionMapTransform)),g.thickness.value=f.thickness,f.thicknessMap&&(g.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=f.attenuationDistance,g.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(g.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(g.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=f.specularIntensity,g.specularColor.value.copy(f.specularColor),f.specularColorMap&&(g.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,g.specularColorMapTransform)),f.specularIntensityMap&&(g.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,f){f.matcap&&(g.matcap.value=f.matcap)}function _(g,f){const M=t.get(f).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Kp(i,t,e,n){let s={},o={},r=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(M,y){const v=y.program;n.uniformBlockBinding(M,v)}function l(M,y){let v=s[M.id];v===void 0&&(m(M),v=h(M),s[M.id]=v,M.addEventListener("dispose",g));const D=y.program;n.updateUBOMapping(M,D);const P=t.render.frame;o[M.id]!==P&&(d(M),o[M.id]=P)}function h(M){const y=u();M.__bindingPointIndex=y;const v=i.createBuffer(),D=M.__size,P=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,D,P),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,v),v}function u(){for(let M=0;M<a;M++)if(r.indexOf(M)===-1)return r.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(M){const y=s[M.id],v=M.uniforms,D=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let P=0,A=v.length;P<A;P++){const I=Array.isArray(v[P])?v[P]:[v[P]];for(let S=0,x=I.length;S<x;S++){const C=I[S];if(p(C,P,S,D)===!0){const O=C.__offset,B=Array.isArray(C.value)?C.value:[C.value];let Y=0;for(let W=0;W<B.length;W++){const X=B[W],Q=_(X);typeof X=="number"||typeof X=="boolean"?(C.__data[0]=X,i.bufferSubData(i.UNIFORM_BUFFER,O+Y,C.__data)):X.isMatrix3?(C.__data[0]=X.elements[0],C.__data[1]=X.elements[1],C.__data[2]=X.elements[2],C.__data[3]=0,C.__data[4]=X.elements[3],C.__data[5]=X.elements[4],C.__data[6]=X.elements[5],C.__data[7]=0,C.__data[8]=X.elements[6],C.__data[9]=X.elements[7],C.__data[10]=X.elements[8],C.__data[11]=0):(X.toArray(C.__data,Y),Y+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,O,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(M,y,v,D){const P=M.value,A=y+"_"+v;if(D[A]===void 0)return typeof P=="number"||typeof P=="boolean"?D[A]=P:D[A]=P.clone(),!0;{const I=D[A];if(typeof P=="number"||typeof P=="boolean"){if(I!==P)return D[A]=P,!0}else if(I.equals(P)===!1)return I.copy(P),!0}return!1}function m(M){const y=M.uniforms;let v=0;const D=16;for(let A=0,I=y.length;A<I;A++){const S=Array.isArray(y[A])?y[A]:[y[A]];for(let x=0,C=S.length;x<C;x++){const O=S[x],B=Array.isArray(O.value)?O.value:[O.value];for(let Y=0,W=B.length;Y<W;Y++){const X=B[Y],Q=_(X),V=v%D,tt=V%Q.boundary,it=V+tt;v+=tt,it!==0&&D-it<Q.storage&&(v+=D-it),O.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),O.__offset=v,v+=Q.storage}}}const P=v%D;return P>0&&(v+=D-P),M.__size=v,M.__cache={},this}function _(M){const y={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(y.boundary=4,y.storage=4):M.isVector2?(y.boundary=8,y.storage=8):M.isVector3||M.isColor?(y.boundary=16,y.storage=12):M.isVector4?(y.boundary=16,y.storage=16):M.isMatrix3?(y.boundary=48,y.storage=48):M.isMatrix4?(y.boundary=64,y.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),y}function g(M){const y=M.target;y.removeEventListener("dispose",g);const v=r.indexOf(y.__bindingPointIndex);r.splice(v,1),i.deleteBuffer(s[y.id]),delete s[y.id],delete o[y.id]}function f(){for(const M in s)i.deleteBuffer(s[M]);r=[],s={},o={}}return{bind:c,update:l,dispose:f}}class Lc{constructor(t={}){const{canvas:e=Ol(),context:n=null,depth:s=!0,stencil:o=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=r;const m=new Uint32Array(4),_=new Int32Array(4);let g=null,f=null;const M=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ve,this.toneMapping=Un,this.toneMappingExposure=1;const v=this;let D=!1,P=0,A=0,I=null,S=-1,x=null;const C=new se,O=new se;let B=null;const Y=new qt(0);let W=0,X=e.width,Q=e.height,V=1,tt=null,it=null;const at=new se(0,0,X,Q),wt=new se(0,0,X,Q);let At=!1;const k=new Tr;let K=!1,J=!1;const $=new le,vt=new le,It=new T,Ut=new se,re={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Xt=!1;function me(){return I===null?V:1}let F=n;function ke(b,U){return e.getContext(b,U)}try{const b={alpha:!0,depth:s,stencil:o,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${_r}`),e.addEventListener("webglcontextlost",nt,!1),e.addEventListener("webglcontextrestored",mt,!1),e.addEventListener("webglcontextcreationerror",ft,!1),F===null){const U="webgl2";if(F=ke(U,b),F===null)throw ke(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let Yt,jt,Lt,he,Dt,R,w,z,et,st,Z,Ct,dt,_t,$t,ot,xt,Nt,Ft,Mt,Kt,Vt,ae,L;function ht(){Yt=new tf(F),Yt.init(),Vt=new kp(F,Yt),jt=new ju(F,Yt,t,Vt),Lt=new Op(F,Yt),jt.reverseDepthBuffer&&d&&Lt.buffers.depth.setReversed(!0),he=new sf(F),Dt=new yp,R=new zp(F,Yt,Lt,Dt,jt,Vt,he),w=new $u(v),z=new Qu(v),et=new hh(F),ae=new qu(F,et),st=new ef(F,et,he,ae),Z=new rf(F,st,et,he),Ft=new of(F,jt,R),ot=new Ku(Dt),Ct=new wp(v,w,z,Yt,jt,ae,ot),dt=new jp(v,Dt),_t=new Ep,$t=new Pp(Yt),Nt=new Xu(v,w,z,Lt,Z,p,c),xt=new Np(v,Z,jt),L=new Kp(F,he,jt,Lt),Mt=new Yu(F,Yt,he),Kt=new nf(F,Yt,he),he.programs=Ct.programs,v.capabilities=jt,v.extensions=Yt,v.properties=Dt,v.renderLists=_t,v.shadowMap=xt,v.state=Lt,v.info=he}ht();const q=new qp(v,F);this.xr=q,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){const b=Yt.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=Yt.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(b){b!==void 0&&(V=b,this.setSize(X,Q,!1))},this.getSize=function(b){return b.set(X,Q)},this.setSize=function(b,U,H=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}X=b,Q=U,e.width=Math.floor(b*V),e.height=Math.floor(U*V),H===!0&&(e.style.width=b+"px",e.style.height=U+"px"),this.setViewport(0,0,b,U)},this.getDrawingBufferSize=function(b){return b.set(X*V,Q*V).floor()},this.setDrawingBufferSize=function(b,U,H){X=b,Q=U,V=H,e.width=Math.floor(b*H),e.height=Math.floor(U*H),this.setViewport(0,0,b,U)},this.getCurrentViewport=function(b){return b.copy(C)},this.getViewport=function(b){return b.copy(at)},this.setViewport=function(b,U,H,G){b.isVector4?at.set(b.x,b.y,b.z,b.w):at.set(b,U,H,G),Lt.viewport(C.copy(at).multiplyScalar(V).round())},this.getScissor=function(b){return b.copy(wt)},this.setScissor=function(b,U,H,G){b.isVector4?wt.set(b.x,b.y,b.z,b.w):wt.set(b,U,H,G),Lt.scissor(O.copy(wt).multiplyScalar(V).round())},this.getScissorTest=function(){return At},this.setScissorTest=function(b){Lt.setScissorTest(At=b)},this.setOpaqueSort=function(b){tt=b},this.setTransparentSort=function(b){it=b},this.getClearColor=function(b){return b.copy(Nt.getClearColor())},this.setClearColor=function(){Nt.setClearColor.apply(Nt,arguments)},this.getClearAlpha=function(){return Nt.getClearAlpha()},this.setClearAlpha=function(){Nt.setClearAlpha.apply(Nt,arguments)},this.clear=function(b=!0,U=!0,H=!0){let G=0;if(b){let N=!1;if(I!==null){const rt=I.texture.format;N=rt===Er||rt===Sr||rt===yr}if(N){const rt=I.texture.type,pt=rt===xn||rt===Zn||rt===Wi||rt===bi||rt===Mr||rt===wr,yt=Nt.getClearColor(),St=Nt.getClearAlpha(),Bt=yt.r,kt=yt.g,Et=yt.b;pt?(m[0]=Bt,m[1]=kt,m[2]=Et,m[3]=St,F.clearBufferuiv(F.COLOR,0,m)):(_[0]=Bt,_[1]=kt,_[2]=Et,_[3]=St,F.clearBufferiv(F.COLOR,0,_))}else G|=F.COLOR_BUFFER_BIT}U&&(G|=F.DEPTH_BUFFER_BIT),H&&(G|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",nt,!1),e.removeEventListener("webglcontextrestored",mt,!1),e.removeEventListener("webglcontextcreationerror",ft,!1),_t.dispose(),$t.dispose(),Dt.dispose(),w.dispose(),z.dispose(),Z.dispose(),ae.dispose(),L.dispose(),Ct.dispose(),q.dispose(),q.removeEventListener("sessionstart",Lr),q.removeEventListener("sessionend",Ur),On.stop()};function nt(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),D=!0}function mt(){console.log("THREE.WebGLRenderer: Context Restored."),D=!1;const b=he.autoReset,U=xt.enabled,H=xt.autoUpdate,G=xt.needsUpdate,N=xt.type;ht(),he.autoReset=b,xt.enabled=U,xt.autoUpdate=H,xt.needsUpdate=G,xt.type=N}function ft(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function zt(b){const U=b.target;U.removeEventListener("dispose",zt),fe(U)}function fe(b){Te(b),Dt.remove(b)}function Te(b){const U=Dt.get(b).programs;U!==void 0&&(U.forEach(function(H){Ct.releaseProgram(H)}),b.isShaderMaterial&&Ct.releaseShaderCache(b))}this.renderBufferDirect=function(b,U,H,G,N,rt){U===null&&(U=re);const pt=N.isMesh&&N.matrixWorld.determinant()<0,yt=Yc(b,U,H,G,N);Lt.setMaterial(G,pt);let St=H.index,Bt=1;if(G.wireframe===!0){if(St=st.getWireframeAttribute(H),St===void 0)return;Bt=2}const kt=H.drawRange,Et=H.attributes.position;let Jt=kt.start*Bt,ce=(kt.start+kt.count)*Bt;rt!==null&&(Jt=Math.max(Jt,rt.start*Bt),ce=Math.min(ce,(rt.start+rt.count)*Bt)),St!==null?(Jt=Math.max(Jt,0),ce=Math.min(ce,St.count)):Et!=null&&(Jt=Math.max(Jt,0),ce=Math.min(ce,Et.count));const de=ce-Jt;if(de<0||de===1/0)return;ae.setup(N,G,yt,H,St);let Ie,Qt=Mt;if(St!==null&&(Ie=et.get(St),Qt=Kt,Qt.setIndex(Ie)),N.isMesh)G.wireframe===!0?(Lt.setLineWidth(G.wireframeLinewidth*me()),Qt.setMode(F.LINES)):Qt.setMode(F.TRIANGLES);else if(N.isLine){let Pt=G.linewidth;Pt===void 0&&(Pt=1),Lt.setLineWidth(Pt*me()),N.isLineSegments?Qt.setMode(F.LINES):N.isLineLoop?Qt.setMode(F.LINE_LOOP):Qt.setMode(F.LINE_STRIP)}else N.isPoints?Qt.setMode(F.POINTS):N.isSprite&&Qt.setMode(F.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)Qt.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(Yt.get("WEBGL_multi_draw"))Qt.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const Pt=N._multiDrawStarts,cn=N._multiDrawCounts,te=N._multiDrawCount,qe=St?et.get(St).bytesPerElement:1,ei=Dt.get(G).currentProgram.getUniforms();for(let Oe=0;Oe<te;Oe++)ei.setValue(F,"_gl_DrawID",Oe),Qt.render(Pt[Oe]/qe,cn[Oe])}else if(N.isInstancedMesh)Qt.renderInstances(Jt,de,N.count);else if(H.isInstancedBufferGeometry){const Pt=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,cn=Math.min(H.instanceCount,Pt);Qt.renderInstances(Jt,de,cn)}else Qt.render(Jt,de)};function ee(b,U,H){b.transparent===!0&&b.side===we&&b.forceSinglePass===!1?(b.side=Ne,b.needsUpdate=!0,Zi(b,U,H),b.side=Nn,b.needsUpdate=!0,Zi(b,U,H),b.side=we):Zi(b,U,H)}this.compile=function(b,U,H=null){H===null&&(H=b),f=$t.get(H),f.init(U),y.push(f),H.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(f.pushLight(N),N.castShadow&&f.pushShadow(N))}),b!==H&&b.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(f.pushLight(N),N.castShadow&&f.pushShadow(N))}),f.setupLights();const G=new Set;return b.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const rt=N.material;if(rt)if(Array.isArray(rt))for(let pt=0;pt<rt.length;pt++){const yt=rt[pt];ee(yt,H,N),G.add(yt)}else ee(rt,H,N),G.add(rt)}),y.pop(),f=null,G},this.compileAsync=function(b,U,H=null){const G=this.compile(b,U,H);return new Promise(N=>{function rt(){if(G.forEach(function(pt){Dt.get(pt).currentProgram.isReady()&&G.delete(pt)}),G.size===0){N(b);return}setTimeout(rt,10)}Yt.get("KHR_parallel_shader_compile")!==null?rt():setTimeout(rt,10)})};let Xe=null;function an(b){Xe&&Xe(b)}function Lr(){On.stop()}function Ur(){On.start()}const On=new Tc;On.setAnimationLoop(an),typeof self<"u"&&On.setContext(self),this.setAnimationLoop=function(b){Xe=b,q.setAnimationLoop(b),b===null?On.stop():On.start()},q.addEventListener("sessionstart",Lr),q.addEventListener("sessionend",Ur),this.render=function(b,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(U),U=q.getCamera()),b.isScene===!0&&b.onBeforeRender(v,b,U,I),f=$t.get(b,y.length),f.init(U),y.push(f),vt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),k.setFromProjectionMatrix(vt),J=this.localClippingEnabled,K=ot.init(this.clippingPlanes,J),g=_t.get(b,M.length),g.init(),M.push(g),q.enabled===!0&&q.isPresenting===!0){const rt=v.xr.getDepthSensingMesh();rt!==null&&Hs(rt,U,-1/0,v.sortObjects)}Hs(b,U,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort(tt,it),Xt=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,Xt&&Nt.addToRenderList(g,b),this.info.render.frame++,K===!0&&ot.beginShadows();const H=f.state.shadowsArray;xt.render(H,b,U),K===!0&&ot.endShadows(),this.info.autoReset===!0&&this.info.reset();const G=g.opaque,N=g.transmissive;if(f.setupLights(),U.isArrayCamera){const rt=U.cameras;if(N.length>0)for(let pt=0,yt=rt.length;pt<yt;pt++){const St=rt[pt];Fr(G,N,b,St)}Xt&&Nt.render(b);for(let pt=0,yt=rt.length;pt<yt;pt++){const St=rt[pt];Nr(g,b,St,St.viewport)}}else N.length>0&&Fr(G,N,b,U),Xt&&Nt.render(b),Nr(g,b,U);I!==null&&(R.updateMultisampleRenderTarget(I),R.updateRenderTargetMipmap(I)),b.isScene===!0&&b.onAfterRender(v,b,U),ae.resetDefaultState(),S=-1,x=null,y.pop(),y.length>0?(f=y[y.length-1],K===!0&&ot.setGlobalState(v.clippingPlanes,f.state.camera)):f=null,M.pop(),M.length>0?g=M[M.length-1]:g=null};function Hs(b,U,H,G){if(b.visible===!1)return;if(b.layers.test(U.layers)){if(b.isGroup)H=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(U);else if(b.isLight)f.pushLight(b),b.castShadow&&f.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||k.intersectsSprite(b)){G&&Ut.setFromMatrixPosition(b.matrixWorld).applyMatrix4(vt);const pt=Z.update(b),yt=b.material;yt.visible&&g.push(b,pt,yt,H,Ut.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||k.intersectsObject(b))){const pt=Z.update(b),yt=b.material;if(G&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Ut.copy(b.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),Ut.copy(pt.boundingSphere.center)),Ut.applyMatrix4(b.matrixWorld).applyMatrix4(vt)),Array.isArray(yt)){const St=pt.groups;for(let Bt=0,kt=St.length;Bt<kt;Bt++){const Et=St[Bt],Jt=yt[Et.materialIndex];Jt&&Jt.visible&&g.push(b,pt,Jt,H,Ut.z,Et)}}else yt.visible&&g.push(b,pt,yt,H,Ut.z,null)}}const rt=b.children;for(let pt=0,yt=rt.length;pt<yt;pt++)Hs(rt[pt],U,H,G)}function Nr(b,U,H,G){const N=b.opaque,rt=b.transmissive,pt=b.transparent;f.setupLightsView(H),K===!0&&ot.setGlobalState(v.clippingPlanes,H),G&&Lt.viewport(C.copy(G)),N.length>0&&$i(N,U,H),rt.length>0&&$i(rt,U,H),pt.length>0&&$i(pt,U,H),Lt.buffers.depth.setTest(!0),Lt.buffers.depth.setMask(!0),Lt.buffers.color.setMask(!0),Lt.setPolygonOffset(!1)}function Fr(b,U,H,G){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[G.id]===void 0&&(f.state.transmissionRenderTarget[G.id]=new Jn(1,1,{generateMipmaps:!0,type:Yt.has("EXT_color_buffer_half_float")||Yt.has("EXT_color_buffer_float")?qi:xn,minFilter:jn,samples:4,stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Zt.workingColorSpace}));const rt=f.state.transmissionRenderTarget[G.id],pt=G.viewport||C;rt.setSize(pt.z,pt.w);const yt=v.getRenderTarget();v.setRenderTarget(rt),v.getClearColor(Y),W=v.getClearAlpha(),W<1&&v.setClearColor(16777215,.5),v.clear(),Xt&&Nt.render(H);const St=v.toneMapping;v.toneMapping=Un;const Bt=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),f.setupLightsView(G),K===!0&&ot.setGlobalState(v.clippingPlanes,G),$i(b,H,G),R.updateMultisampleRenderTarget(rt),R.updateRenderTargetMipmap(rt),Yt.has("WEBGL_multisampled_render_to_texture")===!1){let kt=!1;for(let Et=0,Jt=U.length;Et<Jt;Et++){const ce=U[Et],de=ce.object,Ie=ce.geometry,Qt=ce.material,Pt=ce.group;if(Qt.side===we&&de.layers.test(G.layers)){const cn=Qt.side;Qt.side=Ne,Qt.needsUpdate=!0,Or(de,H,G,Ie,Qt,Pt),Qt.side=cn,Qt.needsUpdate=!0,kt=!0}}kt===!0&&(R.updateMultisampleRenderTarget(rt),R.updateRenderTargetMipmap(rt))}v.setRenderTarget(yt),v.setClearColor(Y,W),Bt!==void 0&&(G.viewport=Bt),v.toneMapping=St}function $i(b,U,H){const G=U.isScene===!0?U.overrideMaterial:null;for(let N=0,rt=b.length;N<rt;N++){const pt=b[N],yt=pt.object,St=pt.geometry,Bt=G===null?pt.material:G,kt=pt.group;yt.layers.test(H.layers)&&Or(yt,U,H,St,Bt,kt)}}function Or(b,U,H,G,N,rt){b.onBeforeRender(v,U,H,G,N,rt),b.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),N.onBeforeRender(v,U,H,G,b,rt),N.transparent===!0&&N.side===we&&N.forceSinglePass===!1?(N.side=Ne,N.needsUpdate=!0,v.renderBufferDirect(H,U,G,N,b,rt),N.side=Nn,N.needsUpdate=!0,v.renderBufferDirect(H,U,G,N,b,rt),N.side=we):v.renderBufferDirect(H,U,G,N,b,rt),b.onAfterRender(v,U,H,G,N,rt)}function Zi(b,U,H){U.isScene!==!0&&(U=re);const G=Dt.get(b),N=f.state.lights,rt=f.state.shadowsArray,pt=N.state.version,yt=Ct.getParameters(b,N.state,rt,U,H),St=Ct.getProgramCacheKey(yt);let Bt=G.programs;G.environment=b.isMeshStandardMaterial?U.environment:null,G.fog=U.fog,G.envMap=(b.isMeshStandardMaterial?z:w).get(b.envMap||G.environment),G.envMapRotation=G.environment!==null&&b.envMap===null?U.environmentRotation:b.envMapRotation,Bt===void 0&&(b.addEventListener("dispose",zt),Bt=new Map,G.programs=Bt);let kt=Bt.get(St);if(kt!==void 0){if(G.currentProgram===kt&&G.lightsStateVersion===pt)return zr(b,yt),kt}else yt.uniforms=Ct.getUniforms(b),b.onBeforeCompile(yt,v),kt=Ct.acquireProgram(yt,St),Bt.set(St,kt),G.uniforms=yt.uniforms;const Et=G.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Et.clippingPlanes=ot.uniform),zr(b,yt),G.needsLights=Kc(b),G.lightsStateVersion=pt,G.needsLights&&(Et.ambientLightColor.value=N.state.ambient,Et.lightProbe.value=N.state.probe,Et.directionalLights.value=N.state.directional,Et.directionalLightShadows.value=N.state.directionalShadow,Et.spotLights.value=N.state.spot,Et.spotLightShadows.value=N.state.spotShadow,Et.rectAreaLights.value=N.state.rectArea,Et.ltc_1.value=N.state.rectAreaLTC1,Et.ltc_2.value=N.state.rectAreaLTC2,Et.pointLights.value=N.state.point,Et.pointLightShadows.value=N.state.pointShadow,Et.hemisphereLights.value=N.state.hemi,Et.directionalShadowMap.value=N.state.directionalShadowMap,Et.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Et.spotShadowMap.value=N.state.spotShadowMap,Et.spotLightMatrix.value=N.state.spotLightMatrix,Et.spotLightMap.value=N.state.spotLightMap,Et.pointShadowMap.value=N.state.pointShadowMap,Et.pointShadowMatrix.value=N.state.pointShadowMatrix),G.currentProgram=kt,G.uniformsList=null,kt}function Br(b){if(b.uniformsList===null){const U=b.currentProgram.getUniforms();b.uniformsList=Cs.seqWithValue(U.seq,b.uniforms)}return b.uniformsList}function zr(b,U){const H=Dt.get(b);H.outputColorSpace=U.outputColorSpace,H.batching=U.batching,H.batchingColor=U.batchingColor,H.instancing=U.instancing,H.instancingColor=U.instancingColor,H.instancingMorph=U.instancingMorph,H.skinning=U.skinning,H.morphTargets=U.morphTargets,H.morphNormals=U.morphNormals,H.morphColors=U.morphColors,H.morphTargetsCount=U.morphTargetsCount,H.numClippingPlanes=U.numClippingPlanes,H.numIntersection=U.numClipIntersection,H.vertexAlphas=U.vertexAlphas,H.vertexTangents=U.vertexTangents,H.toneMapping=U.toneMapping}function Yc(b,U,H,G,N){U.isScene!==!0&&(U=re),R.resetTextureUnits();const rt=U.fog,pt=G.isMeshStandardMaterial?U.environment:null,yt=I===null?v.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:Ri,St=(G.isMeshStandardMaterial?z:w).get(G.envMap||pt),Bt=G.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,kt=!!H.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Et=!!H.morphAttributes.position,Jt=!!H.morphAttributes.normal,ce=!!H.morphAttributes.color;let de=Un;G.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(de=v.toneMapping);const Ie=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,Qt=Ie!==void 0?Ie.length:0,Pt=Dt.get(G),cn=f.state.lights;if(K===!0&&(J===!0||b!==x)){const He=b===x&&G.id===S;ot.setState(G,b,He)}let te=!1;G.version===Pt.__version?(Pt.needsLights&&Pt.lightsStateVersion!==cn.state.version||Pt.outputColorSpace!==yt||N.isBatchedMesh&&Pt.batching===!1||!N.isBatchedMesh&&Pt.batching===!0||N.isBatchedMesh&&Pt.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Pt.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Pt.instancing===!1||!N.isInstancedMesh&&Pt.instancing===!0||N.isSkinnedMesh&&Pt.skinning===!1||!N.isSkinnedMesh&&Pt.skinning===!0||N.isInstancedMesh&&Pt.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Pt.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Pt.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Pt.instancingMorph===!1&&N.morphTexture!==null||Pt.envMap!==St||G.fog===!0&&Pt.fog!==rt||Pt.numClippingPlanes!==void 0&&(Pt.numClippingPlanes!==ot.numPlanes||Pt.numIntersection!==ot.numIntersection)||Pt.vertexAlphas!==Bt||Pt.vertexTangents!==kt||Pt.morphTargets!==Et||Pt.morphNormals!==Jt||Pt.morphColors!==ce||Pt.toneMapping!==de||Pt.morphTargetsCount!==Qt)&&(te=!0):(te=!0,Pt.__version=G.version);let qe=Pt.currentProgram;te===!0&&(qe=Zi(G,U,N));let ei=!1,Oe=!1,Ii=!1;const ue=qe.getUniforms(),tn=Pt.uniforms;if(Lt.useProgram(qe.program)&&(ei=!0,Oe=!0,Ii=!0),G.id!==S&&(S=G.id,Oe=!0),ei||x!==b){Lt.buffers.depth.getReversed()?($.copy(b.projectionMatrix),zl($),kl($),ue.setValue(F,"projectionMatrix",$)):ue.setValue(F,"projectionMatrix",b.projectionMatrix),ue.setValue(F,"viewMatrix",b.matrixWorldInverse);const yn=ue.map.cameraPosition;yn!==void 0&&yn.setValue(F,It.setFromMatrixPosition(b.matrixWorld)),jt.logarithmicDepthBuffer&&ue.setValue(F,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&ue.setValue(F,"isOrthographic",b.isOrthographicCamera===!0),x!==b&&(x=b,Oe=!0,Ii=!0)}if(N.isSkinnedMesh){ue.setOptional(F,N,"bindMatrix"),ue.setOptional(F,N,"bindMatrixInverse");const He=N.skeleton;He&&(He.boneTexture===null&&He.computeBoneTexture(),ue.setValue(F,"boneTexture",He.boneTexture,R))}N.isBatchedMesh&&(ue.setOptional(F,N,"batchingTexture"),ue.setValue(F,"batchingTexture",N._matricesTexture,R),ue.setOptional(F,N,"batchingIdTexture"),ue.setValue(F,"batchingIdTexture",N._indirectTexture,R),ue.setOptional(F,N,"batchingColorTexture"),N._colorsTexture!==null&&ue.setValue(F,"batchingColorTexture",N._colorsTexture,R));const Di=H.morphAttributes;if((Di.position!==void 0||Di.normal!==void 0||Di.color!==void 0)&&Ft.update(N,H,qe),(Oe||Pt.receiveShadow!==N.receiveShadow)&&(Pt.receiveShadow=N.receiveShadow,ue.setValue(F,"receiveShadow",N.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(tn.envMap.value=St,tn.flipEnvMap.value=St.isCubeTexture&&St.isRenderTargetTexture===!1?-1:1),G.isMeshStandardMaterial&&G.envMap===null&&U.environment!==null&&(tn.envMapIntensity.value=U.environmentIntensity),Oe&&(ue.setValue(F,"toneMappingExposure",v.toneMappingExposure),Pt.needsLights&&jc(tn,Ii),rt&&G.fog===!0&&dt.refreshFogUniforms(tn,rt),dt.refreshMaterialUniforms(tn,G,V,Q,f.state.transmissionRenderTarget[b.id]),Cs.upload(F,Br(Pt),tn,R)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Cs.upload(F,Br(Pt),tn,R),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&ue.setValue(F,"center",N.center),ue.setValue(F,"modelViewMatrix",N.modelViewMatrix),ue.setValue(F,"normalMatrix",N.normalMatrix),ue.setValue(F,"modelMatrix",N.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){const He=G.uniformsGroups;for(let yn=0,Sn=He.length;yn<Sn;yn++){const kr=He[yn];L.update(kr,qe),L.bind(kr,qe)}}return qe}function jc(b,U){b.ambientLightColor.needsUpdate=U,b.lightProbe.needsUpdate=U,b.directionalLights.needsUpdate=U,b.directionalLightShadows.needsUpdate=U,b.pointLights.needsUpdate=U,b.pointLightShadows.needsUpdate=U,b.spotLights.needsUpdate=U,b.spotLightShadows.needsUpdate=U,b.rectAreaLights.needsUpdate=U,b.hemisphereLights.needsUpdate=U}function Kc(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return P},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(b,U,H){Dt.get(b.texture).__webglTexture=U,Dt.get(b.depthTexture).__webglTexture=H;const G=Dt.get(b);G.__hasExternalTextures=!0,G.__autoAllocateDepthBuffer=H===void 0,G.__autoAllocateDepthBuffer||Yt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),G.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(b,U){const H=Dt.get(b);H.__webglFramebuffer=U,H.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(b,U=0,H=0){I=b,P=U,A=H;let G=!0,N=null,rt=!1,pt=!1;if(b){const St=Dt.get(b);if(St.__useDefaultFramebuffer!==void 0)Lt.bindFramebuffer(F.FRAMEBUFFER,null),G=!1;else if(St.__webglFramebuffer===void 0)R.setupRenderTarget(b);else if(St.__hasExternalTextures)R.rebindTextures(b,Dt.get(b.texture).__webglTexture,Dt.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const Et=b.depthTexture;if(St.__boundDepthTexture!==Et){if(Et!==null&&Dt.has(Et)&&(b.width!==Et.image.width||b.height!==Et.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");R.setupDepthRenderbuffer(b)}}const Bt=b.texture;(Bt.isData3DTexture||Bt.isDataArrayTexture||Bt.isCompressedArrayTexture)&&(pt=!0);const kt=Dt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(kt[U])?N=kt[U][H]:N=kt[U],rt=!0):b.samples>0&&R.useMultisampledRTT(b)===!1?N=Dt.get(b).__webglMultisampledFramebuffer:Array.isArray(kt)?N=kt[H]:N=kt,C.copy(b.viewport),O.copy(b.scissor),B=b.scissorTest}else C.copy(at).multiplyScalar(V).floor(),O.copy(wt).multiplyScalar(V).floor(),B=At;if(Lt.bindFramebuffer(F.FRAMEBUFFER,N)&&G&&Lt.drawBuffers(b,N),Lt.viewport(C),Lt.scissor(O),Lt.setScissorTest(B),rt){const St=Dt.get(b.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+U,St.__webglTexture,H)}else if(pt){const St=Dt.get(b.texture),Bt=U||0;F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,St.__webglTexture,H||0,Bt)}S=-1},this.readRenderTargetPixels=function(b,U,H,G,N,rt,pt){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=Dt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&pt!==void 0&&(yt=yt[pt]),yt){Lt.bindFramebuffer(F.FRAMEBUFFER,yt);try{const St=b.texture,Bt=St.format,kt=St.type;if(!jt.textureFormatReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!jt.textureTypeReadable(kt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=b.width-G&&H>=0&&H<=b.height-N&&F.readPixels(U,H,G,N,Vt.convert(Bt),Vt.convert(kt),rt)}finally{const St=I!==null?Dt.get(I).__webglFramebuffer:null;Lt.bindFramebuffer(F.FRAMEBUFFER,St)}}},this.readRenderTargetPixelsAsync=async function(b,U,H,G,N,rt,pt){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=Dt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&pt!==void 0&&(yt=yt[pt]),yt){const St=b.texture,Bt=St.format,kt=St.type;if(!jt.textureFormatReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!jt.textureTypeReadable(kt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=b.width-G&&H>=0&&H<=b.height-N){Lt.bindFramebuffer(F.FRAMEBUFFER,yt);const Et=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Et),F.bufferData(F.PIXEL_PACK_BUFFER,rt.byteLength,F.STREAM_READ),F.readPixels(U,H,G,N,Vt.convert(Bt),Vt.convert(kt),0);const Jt=I!==null?Dt.get(I).__webglFramebuffer:null;Lt.bindFramebuffer(F.FRAMEBUFFER,Jt);const ce=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await Bl(F,ce,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Et),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,rt),F.deleteBuffer(Et),F.deleteSync(ce),rt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(b,U=null,H=0){b.isTexture!==!0&&(zi("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,b=arguments[1]);const G=Math.pow(2,-H),N=Math.floor(b.image.width*G),rt=Math.floor(b.image.height*G),pt=U!==null?U.x:0,yt=U!==null?U.y:0;R.setTexture2D(b,0),F.copyTexSubImage2D(F.TEXTURE_2D,H,0,0,pt,yt,N,rt),Lt.unbindTexture()},this.copyTextureToTexture=function(b,U,H=null,G=null,N=0){b.isTexture!==!0&&(zi("WebGLRenderer: copyTextureToTexture function signature has changed."),G=arguments[0]||null,b=arguments[1],U=arguments[2],N=arguments[3]||0,H=null);let rt,pt,yt,St,Bt,kt,Et,Jt,ce;const de=b.isCompressedTexture?b.mipmaps[N]:b.image;H!==null?(rt=H.max.x-H.min.x,pt=H.max.y-H.min.y,yt=H.isBox3?H.max.z-H.min.z:1,St=H.min.x,Bt=H.min.y,kt=H.isBox3?H.min.z:0):(rt=de.width,pt=de.height,yt=de.depth||1,St=0,Bt=0,kt=0),G!==null?(Et=G.x,Jt=G.y,ce=G.z):(Et=0,Jt=0,ce=0);const Ie=Vt.convert(U.format),Qt=Vt.convert(U.type);let Pt;U.isData3DTexture?(R.setTexture3D(U,0),Pt=F.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(R.setTexture2DArray(U,0),Pt=F.TEXTURE_2D_ARRAY):(R.setTexture2D(U,0),Pt=F.TEXTURE_2D),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,U.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,U.unpackAlignment);const cn=F.getParameter(F.UNPACK_ROW_LENGTH),te=F.getParameter(F.UNPACK_IMAGE_HEIGHT),qe=F.getParameter(F.UNPACK_SKIP_PIXELS),ei=F.getParameter(F.UNPACK_SKIP_ROWS),Oe=F.getParameter(F.UNPACK_SKIP_IMAGES);F.pixelStorei(F.UNPACK_ROW_LENGTH,de.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,de.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,St),F.pixelStorei(F.UNPACK_SKIP_ROWS,Bt),F.pixelStorei(F.UNPACK_SKIP_IMAGES,kt);const Ii=b.isDataArrayTexture||b.isData3DTexture,ue=U.isDataArrayTexture||U.isData3DTexture;if(b.isRenderTargetTexture||b.isDepthTexture){const tn=Dt.get(b),Di=Dt.get(U),He=Dt.get(tn.__renderTarget),yn=Dt.get(Di.__renderTarget);Lt.bindFramebuffer(F.READ_FRAMEBUFFER,He.__webglFramebuffer),Lt.bindFramebuffer(F.DRAW_FRAMEBUFFER,yn.__webglFramebuffer);for(let Sn=0;Sn<yt;Sn++)Ii&&F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Dt.get(b).__webglTexture,N,kt+Sn),b.isDepthTexture?(ue&&F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Dt.get(U).__webglTexture,N,ce+Sn),F.blitFramebuffer(St,Bt,rt,pt,Et,Jt,rt,pt,F.DEPTH_BUFFER_BIT,F.NEAREST)):ue?F.copyTexSubImage3D(Pt,N,Et,Jt,ce+Sn,St,Bt,rt,pt):F.copyTexSubImage2D(Pt,N,Et,Jt,ce+Sn,St,Bt,rt,pt);Lt.bindFramebuffer(F.READ_FRAMEBUFFER,null),Lt.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else ue?b.isDataTexture||b.isData3DTexture?F.texSubImage3D(Pt,N,Et,Jt,ce,rt,pt,yt,Ie,Qt,de.data):U.isCompressedArrayTexture?F.compressedTexSubImage3D(Pt,N,Et,Jt,ce,rt,pt,yt,Ie,de.data):F.texSubImage3D(Pt,N,Et,Jt,ce,rt,pt,yt,Ie,Qt,de):b.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,N,Et,Jt,rt,pt,Ie,Qt,de.data):b.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,N,Et,Jt,de.width,de.height,Ie,de.data):F.texSubImage2D(F.TEXTURE_2D,N,Et,Jt,rt,pt,Ie,Qt,de);F.pixelStorei(F.UNPACK_ROW_LENGTH,cn),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,te),F.pixelStorei(F.UNPACK_SKIP_PIXELS,qe),F.pixelStorei(F.UNPACK_SKIP_ROWS,ei),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Oe),N===0&&U.generateMipmaps&&F.generateMipmap(Pt),Lt.unbindTexture()},this.copyTextureToTexture3D=function(b,U,H=null,G=null,N=0){return b.isTexture!==!0&&(zi("WebGLRenderer: copyTextureToTexture3D function signature has changed."),H=arguments[0]||null,G=arguments[1]||null,b=arguments[2],U=arguments[3],N=arguments[4]||0),zi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(b,U,H,G,N)},this.initRenderTarget=function(b){Dt.get(b).__webglFramebuffer===void 0&&R.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?R.setTextureCube(b,0):b.isData3DTexture?R.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?R.setTexture2DArray(b,0):R.setTexture2D(b,0),Lt.unbindTexture()},this.resetState=function(){P=0,A=0,I=null,Lt.reset(),ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return _n}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Zt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Zt._getUnpackColorSpace()}}class Rr{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new qt(t),this.density=e}clone(){return new Rr(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Uc extends ye{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new on,this.environmentIntensity=1,this.environmentRotation=new on,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class fr extends Ci{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new qt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Ba=new le,pr=new Bs,xs=new Os,Ms=new T;class za extends ye{constructor(t=new be,e=new fr){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,o=t.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xs.copy(n.boundingSphere),xs.applyMatrix4(s),xs.radius+=o,t.ray.intersectsSphere(xs)===!1)return;Ba.copy(s).invert(),pr.copy(t.ray).applyMatrix4(Ba);const a=o/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){const d=Math.max(0,r.start),p=Math.min(l.count,r.start+r.count);for(let m=d,_=p;m<_;m++){const g=l.getX(m);Ms.fromBufferAttribute(u,g),ka(Ms,g,c,s,t,e,this)}}else{const d=Math.max(0,r.start),p=Math.min(u.count,r.start+r.count);for(let m=d,_=p;m<_;m++)Ms.fromBufferAttribute(u,m),ka(Ms,m,c,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=s.length;o<r;o++){const a=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}}function ka(i,t,e,n,s,o,r){const a=pr.distanceSqToPoint(i);if(a<e){const c=new T;pr.closestPointToPoint(i,c),c.applyMatrix4(n);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;o.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}class wn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),o=0;e.push(0);for(let r=1;r<=t;r++)n=this.getPoint(r/t),o+=n.distanceTo(s),e.push(o),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let s=0;const o=n.length;let r;e?r=e:r=t*n[o-1];let a=0,c=o-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-r,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===r)return s/(o-1);const h=n[s],d=n[s+1]-h,p=(r-h)/d;return(s+p)/(o-1)}getTangent(t,e){let s=t-1e-4,o=t+1e-4;s<0&&(s=0),o>1&&(o=1);const r=this.getPoint(s),a=this.getPoint(o),c=e||(r.isVector2?new gt:new T);return c.copy(a).sub(r).normalize(),c}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new T,s=[],o=[],r=[],a=new T,c=new le;for(let p=0;p<=t;p++){const m=p/t;s[p]=this.getTangentAt(m,new T)}o[0]=new T,r[0]=new T;let l=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),d<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),o[0].crossVectors(s[0],a),r[0].crossVectors(s[0],o[0]);for(let p=1;p<=t;p++){if(o[p]=o[p-1].clone(),r[p]=r[p-1].clone(),a.crossVectors(s[p-1],s[p]),a.length()>Number.EPSILON){a.normalize();const m=Math.acos(Se(s[p-1].dot(s[p]),-1,1));o[p].applyMatrix4(c.makeRotationAxis(a,m))}r[p].crossVectors(s[p],o[p])}if(e===!0){let p=Math.acos(Se(o[0].dot(o[t]),-1,1));p/=t,s[0].dot(a.crossVectors(o[0],o[t]))>0&&(p=-p);for(let m=1;m<=t;m++)o[m].applyMatrix4(c.makeRotationAxis(s[m],p*m)),r[m].crossVectors(s[m],o[m])}return{tangents:s,normals:o,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Nc extends wn{constructor(t=0,e=0,n=1,s=1,o=0,r=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=o,this.aEndAngle=r,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new gt){const n=e,s=Math.PI*2;let o=this.aEndAngle-this.aStartAngle;const r=Math.abs(o)<Number.EPSILON;for(;o<0;)o+=s;for(;o>s;)o-=s;o<Number.EPSILON&&(r?o=0:o=s),this.aClockwise===!0&&!r&&(o===s?o=-s:o=o-s);const a=this.aStartAngle+t*o;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=c-this.aX,p=l-this.aY;c=d*h-p*u+this.aX,l=d*u+p*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class $p extends Nc{constructor(t,e,n,s,o,r){super(t,e,n,n,s,o,r),this.isArcCurve=!0,this.type="ArcCurve"}}function Cr(){let i=0,t=0,e=0,n=0;function s(o,r,a,c){i=o,t=a,e=-3*o+3*r-2*a-c,n=2*o-2*r+a+c}return{initCatmullRom:function(o,r,a,c,l){s(r,a,l*(a-o),l*(c-r))},initNonuniformCatmullRom:function(o,r,a,c,l,h,u){let d=(r-o)/l-(a-o)/(l+h)+(a-r)/h,p=(a-r)/h-(c-r)/(h+u)+(c-a)/u;d*=h,p*=h,s(r,a,d,p)},calc:function(o){const r=o*o,a=r*o;return i+t*o+e*r+n*a}}}const ws=new T,vo=new Cr,xo=new Cr,Mo=new Cr;class Ds extends wn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new T){const n=e,s=this.points,o=s.length,r=(o-(this.closed?0:1))*t;let a=Math.floor(r),c=r-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/o)+1)*o:c===0&&a===o-1&&(a=o-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%o]:(ws.subVectors(s[0],s[1]).add(s[0]),l=ws);const u=s[a%o],d=s[(a+1)%o];if(this.closed||a+2<o?h=s[(a+2)%o]:(ws.subVectors(s[o-1],s[o-2]).add(s[o-1]),h=ws),this.curveType==="centripetal"||this.curveType==="chordal"){const p=this.curveType==="chordal"?.5:.25;let m=Math.pow(l.distanceToSquared(u),p),_=Math.pow(u.distanceToSquared(d),p),g=Math.pow(d.distanceToSquared(h),p);_<1e-4&&(_=1),m<1e-4&&(m=_),g<1e-4&&(g=_),vo.initNonuniformCatmullRom(l.x,u.x,d.x,h.x,m,_,g),xo.initNonuniformCatmullRom(l.y,u.y,d.y,h.y,m,_,g),Mo.initNonuniformCatmullRom(l.z,u.z,d.z,h.z,m,_,g)}else this.curveType==="catmullrom"&&(vo.initCatmullRom(l.x,u.x,d.x,h.x,this.tension),xo.initCatmullRom(l.y,u.y,d.y,h.y,this.tension),Mo.initCatmullRom(l.z,u.z,d.z,h.z,this.tension));return n.set(vo.calc(c),xo.calc(c),Mo.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new T().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Ha(i,t,e,n,s){const o=(n-t)*.5,r=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+o+r)*c+(-3*e+3*n-2*o-r)*a+o*i+e}function Zp(i,t){const e=1-i;return e*e*t}function Jp(i,t){return 2*(1-i)*i*t}function Qp(i,t){return i*i*t}function Hi(i,t,e,n){return Zp(i,t)+Jp(i,e)+Qp(i,n)}function tm(i,t){const e=1-i;return e*e*e*t}function em(i,t){const e=1-i;return 3*e*e*i*t}function nm(i,t){return 3*(1-i)*i*i*t}function im(i,t){return i*i*i*t}function Gi(i,t,e,n,s){return tm(i,t)+em(i,e)+nm(i,n)+im(i,s)}class sm extends wn{constructor(t=new gt,e=new gt,n=new gt,s=new gt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new gt){const n=e,s=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(Gi(t,s.x,o.x,r.x,a.x),Gi(t,s.y,o.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class om extends wn{constructor(t=new T,e=new T,n=new T,s=new T){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new T){const n=e,s=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(Gi(t,s.x,o.x,r.x,a.x),Gi(t,s.y,o.y,r.y,a.y),Gi(t,s.z,o.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class rm extends wn{constructor(t=new gt,e=new gt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new gt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new gt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class am extends wn{constructor(t=new T,e=new T){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new T){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new T){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class cm extends wn{constructor(t=new gt,e=new gt,n=new gt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new gt){const n=e,s=this.v0,o=this.v1,r=this.v2;return n.set(Hi(t,s.x,o.x,r.x),Hi(t,s.y,o.y,r.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Fc extends wn{constructor(t=new T,e=new T,n=new T){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new T){const n=e,s=this.v0,o=this.v1,r=this.v2;return n.set(Hi(t,s.x,o.x,r.x),Hi(t,s.y,o.y,r.y),Hi(t,s.z,o.z,r.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class lm extends wn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new gt){const n=e,s=this.points,o=(s.length-1)*t,r=Math.floor(o),a=o-r,c=s[r===0?r:r-1],l=s[r],h=s[r>s.length-2?s.length-1:r+1],u=s[r>s.length-3?s.length-1:r+2];return n.set(Ha(a,c.x,l.x,h.x,u.x),Ha(a,c.y,l.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new gt().fromArray(s))}return this}}var hm=Object.freeze({__proto__:null,ArcCurve:$p,CatmullRomCurve3:Ds,CubicBezierCurve:sm,CubicBezierCurve3:om,EllipseCurve:Nc,LineCurve:rm,LineCurve3:am,QuadraticBezierCurve:cm,QuadraticBezierCurve3:Fc,SplineCurve:lm});class Je extends be{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const o=[],r=[],a=[],c=[],l=new T,h=new gt;r.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const p=n+u/e*s;l.x=t*Math.cos(p),l.y=t*Math.sin(p),r.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(r[d]/t+1)/2,h.y=(r[d+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)o.push(u,u+1,0);this.setIndex(o),this.setAttribute("position",new oe(r,3)),this.setAttribute("normal",new oe(a,3)),this.setAttribute("uv",new oe(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Je(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class lt extends be{constructor(t=1,e=1,n=1,s=32,o=1,r=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:o,openEnded:r,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),o=Math.floor(o);const h=[],u=[],d=[],p=[];let m=0;const _=[],g=n/2;let f=0;M(),r===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new oe(u,3)),this.setAttribute("normal",new oe(d,3)),this.setAttribute("uv",new oe(p,2));function M(){const v=new T,D=new T;let P=0;const A=(e-t)/n;for(let I=0;I<=o;I++){const S=[],x=I/o,C=x*(e-t)+t;for(let O=0;O<=s;O++){const B=O/s,Y=B*c+a,W=Math.sin(Y),X=Math.cos(Y);D.x=C*W,D.y=-x*n+g,D.z=C*X,u.push(D.x,D.y,D.z),v.set(W,A,X).normalize(),d.push(v.x,v.y,v.z),p.push(B,1-x),S.push(m++)}_.push(S)}for(let I=0;I<s;I++)for(let S=0;S<o;S++){const x=_[S][I],C=_[S+1][I],O=_[S+1][I+1],B=_[S][I+1];(t>0||S!==0)&&(h.push(x,C,B),P+=3),(e>0||S!==o-1)&&(h.push(C,O,B),P+=3)}l.addGroup(f,P,0),f+=P}function y(v){const D=m,P=new gt,A=new T;let I=0;const S=v===!0?t:e,x=v===!0?1:-1;for(let O=1;O<=s;O++)u.push(0,g*x,0),d.push(0,x,0),p.push(.5,.5),m++;const C=m;for(let O=0;O<=s;O++){const Y=O/s*c+a,W=Math.cos(Y),X=Math.sin(Y);A.x=S*X,A.y=g*x,A.z=S*W,u.push(A.x,A.y,A.z),d.push(0,x,0),P.x=W*.5+.5,P.y=X*.5*x+.5,p.push(P.x,P.y),m++}for(let O=0;O<s;O++){const B=D+O,Y=C+O;v===!0?h.push(Y,Y+1,B):h.push(Y+1,Y,B),I+=3}l.addGroup(f,I,v===!0?1:2),f+=I}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new lt(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ot extends lt{constructor(t=1,e=1,n=32,s=1,o=!1,r=0,a=Math.PI*2){super(0,t,e,n,s,o,r,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:o,thetaStart:r,thetaLength:a}}static fromJSON(t){return new Ot(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class ks extends be{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const o=[],r=[];a(s),l(n),h(),this.setAttribute("position",new oe(o,3)),this.setAttribute("normal",new oe(o.slice(),3)),this.setAttribute("uv",new oe(r,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(M){const y=new T,v=new T,D=new T;for(let P=0;P<e.length;P+=3)p(e[P+0],y),p(e[P+1],v),p(e[P+2],D),c(y,v,D,M)}function c(M,y,v,D){const P=D+1,A=[];for(let I=0;I<=P;I++){A[I]=[];const S=M.clone().lerp(v,I/P),x=y.clone().lerp(v,I/P),C=P-I;for(let O=0;O<=C;O++)O===0&&I===P?A[I][O]=S:A[I][O]=S.clone().lerp(x,O/C)}for(let I=0;I<P;I++)for(let S=0;S<2*(P-I)-1;S++){const x=Math.floor(S/2);S%2===0?(d(A[I][x+1]),d(A[I+1][x]),d(A[I][x])):(d(A[I][x+1]),d(A[I+1][x+1]),d(A[I+1][x]))}}function l(M){const y=new T;for(let v=0;v<o.length;v+=3)y.x=o[v+0],y.y=o[v+1],y.z=o[v+2],y.normalize().multiplyScalar(M),o[v+0]=y.x,o[v+1]=y.y,o[v+2]=y.z}function h(){const M=new T;for(let y=0;y<o.length;y+=3){M.x=o[y+0],M.y=o[y+1],M.z=o[y+2];const v=g(M)/2/Math.PI+.5,D=f(M)/Math.PI+.5;r.push(v,1-D)}m(),u()}function u(){for(let M=0;M<r.length;M+=6){const y=r[M+0],v=r[M+2],D=r[M+4],P=Math.max(y,v,D),A=Math.min(y,v,D);P>.9&&A<.1&&(y<.2&&(r[M+0]+=1),v<.2&&(r[M+2]+=1),D<.2&&(r[M+4]+=1))}}function d(M){o.push(M.x,M.y,M.z)}function p(M,y){const v=M*3;y.x=t[v+0],y.y=t[v+1],y.z=t[v+2]}function m(){const M=new T,y=new T,v=new T,D=new T,P=new gt,A=new gt,I=new gt;for(let S=0,x=0;S<o.length;S+=9,x+=6){M.set(o[S+0],o[S+1],o[S+2]),y.set(o[S+3],o[S+4],o[S+5]),v.set(o[S+6],o[S+7],o[S+8]),P.set(r[x+0],r[x+1]),A.set(r[x+2],r[x+3]),I.set(r[x+4],r[x+5]),D.copy(M).add(y).add(v).divideScalar(3);const C=g(D);_(P,x+0,M,C),_(A,x+2,y,C),_(I,x+4,v,C)}}function _(M,y,v,D){D<0&&M.x===1&&(r[y]=M.x-1),v.x===0&&v.z===0&&(r[y]=D/2/Math.PI+.5)}function g(M){return Math.atan2(M.z,-M.x)}function f(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ks(t.vertices,t.indices,t.radius,t.details)}}class Ee extends ks{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=1/n,o=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],r=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(o,r,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Ee(t.radius,t.detail)}}class Pe extends ks{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Pe(t.radius,t.detail)}}class $n extends be{constructor(t=.5,e=1,n=32,s=1,o=0,r=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:o,thetaLength:r},n=Math.max(3,n),s=Math.max(1,s);const a=[],c=[],l=[],h=[];let u=t;const d=(e-t)/s,p=new T,m=new gt;for(let _=0;_<=s;_++){for(let g=0;g<=n;g++){const f=o+g/n*r;p.x=u*Math.cos(f),p.y=u*Math.sin(f),c.push(p.x,p.y,p.z),l.push(0,0,1),m.x=(p.x/e+1)/2,m.y=(p.y/e+1)/2,h.push(m.x,m.y)}u+=d}for(let _=0;_<s;_++){const g=_*(n+1);for(let f=0;f<n;f++){const M=f+g,y=M,v=M+n+1,D=M+n+2,P=M+1;a.push(y,v,P),a.push(v,D,P)}}this.setIndex(a),this.setAttribute("position",new oe(c,3)),this.setAttribute("normal",new oe(l,3)),this.setAttribute("uv",new oe(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new $n(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Tt extends be{constructor(t=1,e=32,n=16,s=0,o=Math.PI*2,r=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:o,thetaStart:r,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(r+a,Math.PI);let l=0;const h=[],u=new T,d=new T,p=[],m=[],_=[],g=[];for(let f=0;f<=n;f++){const M=[],y=f/n;let v=0;f===0&&r===0?v=.5/e:f===n&&c===Math.PI&&(v=-.5/e);for(let D=0;D<=e;D++){const P=D/e;u.x=-t*Math.cos(s+P*o)*Math.sin(r+y*a),u.y=t*Math.cos(r+y*a),u.z=t*Math.sin(s+P*o)*Math.sin(r+y*a),m.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),g.push(P+v,1-y),M.push(l++)}h.push(M)}for(let f=0;f<n;f++)for(let M=0;M<e;M++){const y=h[f][M+1],v=h[f][M],D=h[f+1][M],P=h[f+1][M+1];(f!==0||r>0)&&p.push(y,v,P),(f!==n-1||c<Math.PI)&&p.push(v,D,P)}this.setIndex(p),this.setAttribute("position",new oe(m,3)),this.setAttribute("normal",new oe(_,3)),this.setAttribute("uv",new oe(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Tt(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Gt extends be{constructor(t=1,e=.4,n=12,s=48,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:o},n=Math.floor(n),s=Math.floor(s);const r=[],a=[],c=[],l=[],h=new T,u=new T,d=new T;for(let p=0;p<=n;p++)for(let m=0;m<=s;m++){const _=m/s*o,g=p/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(_),u.y=(t+e*Math.cos(g))*Math.sin(_),u.z=e*Math.sin(g),a.push(u.x,u.y,u.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),d.subVectors(u,h).normalize(),c.push(d.x,d.y,d.z),l.push(m/s),l.push(p/n)}for(let p=1;p<=n;p++)for(let m=1;m<=s;m++){const _=(s+1)*p+m-1,g=(s+1)*(p-1)+m-1,f=(s+1)*(p-1)+m,M=(s+1)*p+m;r.push(_,g,M),r.push(g,f,M)}this.setIndex(r),this.setAttribute("position",new oe(a,3)),this.setAttribute("normal",new oe(c,3)),this.setAttribute("uv",new oe(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Gt(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Ls extends be{constructor(t=new Fc(new T(-1,-1,0),new T(-1,1,0),new T(1,1,0)),e=64,n=1,s=8,o=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:o};const r=t.computeFrenetFrames(e,o);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;const a=new T,c=new T,l=new gt;let h=new T;const u=[],d=[],p=[],m=[];_(),this.setIndex(m),this.setAttribute("position",new oe(u,3)),this.setAttribute("normal",new oe(d,3)),this.setAttribute("uv",new oe(p,2));function _(){for(let y=0;y<e;y++)g(y);g(o===!1?e:0),M(),f()}function g(y){h=t.getPointAt(y/e,h);const v=r.normals[y],D=r.binormals[y];for(let P=0;P<=s;P++){const A=P/s*Math.PI*2,I=Math.sin(A),S=-Math.cos(A);c.x=S*v.x+I*D.x,c.y=S*v.y+I*D.y,c.z=S*v.z+I*D.z,c.normalize(),d.push(c.x,c.y,c.z),a.x=h.x+n*c.x,a.y=h.y+n*c.y,a.z=h.z+n*c.z,u.push(a.x,a.y,a.z)}}function f(){for(let y=1;y<=e;y++)for(let v=1;v<=s;v++){const D=(s+1)*(y-1)+(v-1),P=(s+1)*y+(v-1),A=(s+1)*y+v,I=(s+1)*(y-1)+v;m.push(D,P,I),m.push(P,A,I)}}function M(){for(let y=0;y<=e;y++)for(let v=0;v<=s;v++)l.x=y/e,l.y=v/s,p.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Ls(new hm[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}class j extends Ci{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new qt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=mc,this.normalScale=new gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Pr extends ye{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new qt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Oc extends Pr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.groundColor=new qt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const wo=new le,Ga=new T,Va=new T;class Bc{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new gt(512,512),this.map=null,this.mapPass=null,this.matrix=new le,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Tr,this._frameExtents=new gt(1,1),this._viewportCount=1,this._viewports=[new se(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Ga.setFromMatrixPosition(t.matrixWorld),e.position.copy(Ga),Va.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Va),e.updateMatrixWorld(),wo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(wo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(wo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Wa=new le,Bi=new T,yo=new T;class dm extends Bc{constructor(){super(new Ue(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new gt(4,2),this._viewportCount=6,this._viewports=[new se(2,1,1,1),new se(0,1,1,1),new se(3,1,1,1),new se(1,1,1,1),new se(3,0,1,1),new se(1,0,1,1)],this._cubeDirections=[new T(1,0,0),new T(-1,0,0),new T(0,0,1),new T(0,0,-1),new T(0,1,0),new T(0,-1,0)],this._cubeUps=[new T(0,1,0),new T(0,1,0),new T(0,1,0),new T(0,1,0),new T(0,0,1),new T(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,s=this.matrix,o=t.distance||n.far;o!==n.far&&(n.far=o,n.updateProjectionMatrix()),Bi.setFromMatrixPosition(t.matrixWorld),n.position.copy(Bi),yo.copy(n.position),yo.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(yo),n.updateMatrixWorld(),s.makeTranslation(-Bi.x,-Bi.y,-Bi.z),Wa.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Wa)}}class So extends Pr{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new dm}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class um extends Bc{constructor(){super(new Ac(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Vi extends Pr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.target=new ye,this.shadow=new um}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class zc{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Xa(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=Xa();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function Xa(){return performance.now()}const qa=new le;class fm{constructor(t,e,n=0,s=1/0){this.ray=new Bs(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new br,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return qa.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(qa),this}intersectObject(t,e=!0,n=[]){return mr(t,this,n,e),n.sort(Ya),n}intersectObjects(t,e=!0,n=[]){for(let s=0,o=t.length;s<o;s++)mr(t[s],this,n,e);return n.sort(Ya),n}}function Ya(i,t){return i.distance-t.distance}function mr(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){const o=i.children;for(let r=0,a=o.length;r<a;r++)mr(o[r],t,e,!0)}}class ja{constructor(t=1,e=0,n=0){return this.radius=t,this.phi=e,this.theta=n,this}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(Se(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class pm extends ti{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:_r}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=_r);const Ka={type:"change"},Ir={type:"start"},kc={type:"end"},ys=new Bs,$a=new Pn,mm=Math.cos(70*Fl.DEG2RAD),_e=new T,Le=2*Math.PI,ie={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Eo=1e-6;class Hc extends pm{constructor(t,e=null){super(t,e),this.state=ie.NONE,this.enabled=!0,this.target=new T,this.cursor=new T,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:vi.ROTATE,MIDDLE:vi.DOLLY,RIGHT:vi.PAN},this.touches={ONE:gi.ROTATE,TWO:gi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new T,this._lastQuaternion=new Qn,this._lastTargetPosition=new T,this._quat=new Qn().setFromUnitVectors(t.up,new T(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ja,this._sphericalDelta=new ja,this._scale=1,this._panOffset=new T,this._rotateStart=new gt,this._rotateEnd=new gt,this._rotateDelta=new gt,this._panStart=new gt,this._panEnd=new gt,this._panDelta=new gt,this._dollyStart=new gt,this._dollyEnd=new gt,this._dollyDelta=new gt,this._dollyDirection=new T,this._mouse=new gt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=_m.bind(this),this._onPointerDown=gm.bind(this),this._onPointerUp=vm.bind(this),this._onContextMenu=bm.bind(this),this._onMouseWheel=wm.bind(this),this._onKeyDown=ym.bind(this),this._onTouchStart=Sm.bind(this),this._onTouchMove=Em.bind(this),this._onMouseDown=xm.bind(this),this._onMouseMove=Mm.bind(this),this._interceptControlDown=Tm.bind(this),this._interceptControlUp=Am.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Ka),this.update(),this.state=ie.NONE}update(t=null){const e=this.object.position;_e.copy(e).sub(this.target),_e.applyQuaternion(this._quat),this._spherical.setFromVector3(_e),this.autoRotate&&this.state===ie.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Le:n>Math.PI&&(n-=Le),s<-Math.PI?s+=Le:s>Math.PI&&(s-=Le),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let o=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const r=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),o=r!=this._spherical.radius}if(_e.setFromSpherical(this._spherical),_e.applyQuaternion(this._quatInverse),e.copy(this.target).add(_e),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let r=null;if(this.object.isPerspectiveCamera){const a=_e.length();r=this._clampDistance(a*this._scale);const c=a-r;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),o=!!c}else if(this.object.isOrthographicCamera){const a=new T(this._mouse.x,this._mouse.y,0);a.unproject(this.object);const c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),o=c!==this.object.zoom;const l=new T(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(a),this.object.updateMatrixWorld(),r=_e.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;r!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(r).add(this.object.position):(ys.origin.copy(this.object.position),ys.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(ys.direction))<mm?this.object.lookAt(this.target):($a.setFromNormalAndCoplanarPoint(this.object.up,this.target),ys.intersectPlane($a,this.target))))}else if(this.object.isOrthographicCamera){const r=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),r!==this.object.zoom&&(this.object.updateProjectionMatrix(),o=!0)}return this._scale=1,this._performCursorZoom=!1,o||this._lastPosition.distanceToSquared(this.object.position)>Eo||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Eo||this._lastTargetPosition.distanceToSquared(this.target)>Eo?(this.dispatchEvent(Ka),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Le/60*this.autoRotateSpeed*t:Le/60/60*this.autoRotateSpeed}_getZoomScale(t){const e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){_e.setFromMatrixColumn(e,0),_e.multiplyScalar(-t),this._panOffset.add(_e)}_panUp(t,e){this.screenSpacePanning===!0?_e.setFromMatrixColumn(e,1):(_e.setFromMatrixColumn(e,0),_e.crossVectors(this.object.up,_e)),_e.multiplyScalar(t),this._panOffset.add(_e)}_pan(t,e){const n=this.domElement;if(this.object.isPerspectiveCamera){const s=this.object.position;_e.copy(s).sub(this.target);let o=_e.length();o*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*o/n.clientHeight,this.object.matrix),this._panUp(2*e*o/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const n=this.domElement.getBoundingClientRect(),s=t-n.left,o=e-n.top,r=n.width,a=n.height;this._mouse.x=s/r*2-1,this._mouse.y=-(o/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(Le*this._rotateDelta.x/e.clientHeight),this._rotateUp(Le*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(Le*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(-Le*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(Le*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(-Le*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,o=Math.sqrt(n*n+s*s);this._dollyStart.set(0,o)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{const n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),o=.5*(t.pageY+n.y);this._rotateEnd.set(s,o)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(Le*this._rotateDelta.x/e.clientHeight),this._rotateUp(Le*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,o=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,o),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const r=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(r,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new gt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){const e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){const e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}}function gm(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function _m(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function vm(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(kc),this.state=ie.NONE;break;case 1:const t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function xm(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case vi.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=ie.DOLLY;break;case vi.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ie.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ie.ROTATE}break;case vi.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ie.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ie.PAN}break;default:this.state=ie.NONE}this.state!==ie.NONE&&this.dispatchEvent(Ir)}function Mm(i){switch(this.state){case ie.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case ie.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case ie.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function wm(i){this.enabled===!1||this.enableZoom===!1||this.state!==ie.NONE||(i.preventDefault(),this.dispatchEvent(Ir),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(kc))}function ym(i){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(i)}function Sm(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case gi.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=ie.TOUCH_ROTATE;break;case gi.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=ie.TOUCH_PAN;break;default:this.state=ie.NONE}break;case 2:switch(this.touches.TWO){case gi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=ie.TOUCH_DOLLY_PAN;break;case gi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=ie.TOUCH_DOLLY_ROTATE;break;default:this.state=ie.NONE}break;default:this.state=ie.NONE}this.state!==ie.NONE&&this.dispatchEvent(Ir)}function Em(i){switch(this._trackPointer(i),this.state){case ie.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case ie.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case ie.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case ie.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=ie.NONE}}function bm(i){this.enabled!==!1&&i.preventDefault()}function Tm(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Am(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}const In={startingGold:260,startingHealth:20,sellRefundRatio:.75,maxStandardWaves:10},Kn=[{x:-20,z:-10},{x:-10,z:-10},{x:-10,z:4},{x:-1,z:4},{x:-1,z:-8},{x:9,z:-8},{x:9,z:6},{x:18.5,z:6}],Rm=[{id:0,x:-14.5,z:-6.2},{id:1,x:-14,z:.4},{id:2,x:-13.2,z:6.2},{id:3,x:-5.5,z:-6.2},{id:4,x:-5.5,z:-.2},{id:5,x:-5.5,z:7.6},{id:6,x:-5.2,z:-12},{id:7,x:4,z:-11.6},{id:8,x:4,z:-4},{id:9,x:4,z:2},{id:10,x:4.2,z:7.6},{id:11,x:13,z:-4.2},{id:12,x:13,z:2},{id:13,x:13.5,z:9.8}],sn={snowball:{id:"snowball",hotkey:"1",icon:"⛄",color:"#7dd3fc",role:"Ground Splash",canHitAir:!1,baseCost:75,tiers:[{name:"Snowball Mortar",desc:"Lobbed frost snowballs with splash damage",upgradeCost:0,damage:26,range:7.5,fireRate:.78,splashRadius:2.3,slowFactor:.84,slowDuration:1.5,special:"Frost Splash (2.3m)"},{name:"Snow General Cannon",desc:"Brass ice-mortar with wider chilly blast",upgradeCost:95,damage:48,range:8.6,fireRate:.92,splashRadius:3,slowFactor:.74,slowDuration:2,special:"Heavy Chill (3.0m)"},{name:"Yeti Blizzard Fortress",desc:"Twin gilded crystal mortars with huge blizzard AoE",upgradeCost:165,damage:92,range:9.8,fireRate:1.1,splashRadius:3.9,slowFactor:.62,slowDuration:2.6,special:"Blizzard Blast (3.9m)"}]},candycane:{id:"candycane",hotkey:"2",icon:"🍬",color:"#fb7185",role:"Rapid Anti-Air",canHitAir:!0,antiAirBonus:1.35,baseCost:65,tiers:[{name:"Candy Cane Ballista",desc:"Fast peppermint bolts for swift minions",upgradeCost:0,damage:16,range:7.2,fireRate:2.1,critChance:.12,critMult:1.75,special:"12% Peppermint Crit"},{name:"Peppermint Twin-Bow",desc:"Dual gilded candy-cane crossbows with drum feed",upgradeCost:85,damage:28,range:8.4,fireRate:2.9,critChance:.2,critMult:2,special:"20% Crit (2x Dmg)"},{name:"Royal Candy Gatling",desc:"Tri-barrel festive repeater shredding bosses & swarms",upgradeCost:150,damage:46,range:9.6,fireRate:4.1,critChance:.3,critMult:2.25,special:"30% Crit (2.25x)"}]},tinsel:{id:"tinsel",hotkey:"3",icon:"🎄",color:"#fde047",role:"Chain Lightning",baseCost:105,tiers:[{name:"Tinsel Tesla Tree",desc:"Overcharged fairy lights arc between 3 enemies",upgradeCost:0,damage:22,range:6.8,fireRate:1.15,chainCount:3,chainRange:3.6,special:"Chains 3 Foes"},{name:"Silver Garland Spire",desc:"Twin holiday coils shocking 5 enemies at once",upgradeCost:125,damage:38,range:7.8,fireRate:1.35,chainCount:5,chainRange:4.3,special:"Chains 5 Foes"},{name:"Starlight Obelisk",desc:"Grand Bethlehem star arcs high-voltage light to 7 foes",upgradeCost:205,damage:68,range:9,fireRate:1.6,chainCount:7,chainRange:5,special:"Chains 7 Foes"}]},snowglobe:{id:"snowglobe",hotkey:"4",icon:"🔮",color:"#a5f3fc",role:"Frost Slow Aura",baseCost:90,tiers:[{name:"Ornament Frost-Globe",desc:"Pulses freezing mist that slows all nearby foes",upgradeCost:0,damage:10,range:5.8,fireRate:.9,slowFactor:.62,slowDuration:2.5,special:"38% AoE Slow"},{name:"Victorian Ice-Globe",desc:"Spinning icicle rings chill deeply with frostbite",upgradeCost:110,damage:22,range:6.8,fireRate:1.1,slowFactor:.48,slowDuration:3.2,special:"52% Deep Freeze"},{name:"Aurora Prism Sanctuary",desc:"Levitating prism shatters chilled enemies for bonus dmg",upgradeCost:185,damage:42,range:8,fireRate:1.35,slowFactor:.36,slowDuration:3.8,shatterBonus:1.45,special:"64% Freeze + Shatter"}]},nutcracker:{id:"nutcracker",hotkey:"5",icon:"🪖",color:"#fb923c",role:"Heavy Siege",baseCost:120,tiers:[{name:"Nutcracker Howitzer",desc:"Long-range roasted chestnut & hot-coal cannon",upgradeCost:0,damage:64,range:9.5,fireRate:.58,armorPierce:.5,burnDps:0,burnDuration:0,splashRadius:1.2,special:"Armor Piercing"},{name:"Nutcracker Captain",desc:"Ember-loaded gilded cannon ignites targets over time",upgradeCost:140,damage:118,range:11,fireRate:.68,armorPierce:.75,burnDps:14,burnDuration:3.5,splashRadius:1.8,special:"75% Pierce + Burn"},{name:"King Nutcracker Siege",desc:"Royal furnace bombard launches explosive Yule-fire shells",upgradeCost:230,damage:215,range:12.8,fireRate:.82,armorPierce:1,burnDps:30,burnDuration:4.5,splashRadius:2.6,special:"True Pierce + Yule Fire"}]}},Us=["snowball","candycane","tinsel","snowglobe","nutcracker"],Xi={imp:{id:"imp",name:"Naughty Imp",icon:"👺",hp:58,speed:3.5,armor:0,reward:11,score:25,damage:1,scale:1,slowImmune:!1},gingerbread:{id:"gingerbread",name:"Gingerbread Brute",icon:"🍪",hp:155,speed:2.25,armor:.15,reward:19,score:45,damage:1,scale:1.15,slowImmune:!1,regenPerSec:3},wraith:{id:"wraith",name:"Frost Wraith",icon:"👻",hp:115,speed:4.15,armor:.1,reward:22,score:60,damage:1,scale:1.05,slowImmune:!0},coalGolem:{id:"coalGolem",name:"Coal Golem",icon:"🪨",hp:370,speed:1.45,armor:.42,reward:20,score:65,damage:2,scale:1.35,slowImmune:!1,splitAtHpRatio:.5,splitType:"coalMini",splitCount:2},coalMini:{id:"coalMini",name:"Mini Coal Golem",icon:"🔥",hp:115,speed:2.35,armor:.2,reward:12,score:30,damage:1,scale:.82,slowImmune:!1},acolyte:{id:"acolyte",name:"Krampus Acolyte",icon:"🔔",hp:260,speed:2.7,armor:.25,reward:30,score:85,damage:2,scale:1.2,slowImmune:!1,auraSpeedBoost:1.18},snowBat:{id:"snowBat",name:"Blizzard Bat-Imp",icon:"🦇",hp:95,speed:3.85,armor:.05,reward:18,score:55,damage:1,scale:1.05,isFlying:!0,flyHeight:2.35,slowImmune:!1},krampusCrow:{id:"krampusCrow",name:"Blighted Raven",icon:"🐦‍⬛",hp:215,speed:3.25,armor:.25,reward:28,score:80,damage:2,scale:1.2,isFlying:!0,flyHeight:2.75,slowImmune:!1},evilSnowman:{id:"evilSnowman",name:"Abominable Snowman",icon:"☃️",hp:460,speed:1.65,armor:.3,reward:38,score:110,damage:2,scale:1.35,slowImmune:!0},krampus:{id:"krampus",name:"KRAMPUS",icon:"👹",hp:1650,speed:1.38,armor:.35,reward:160,score:500,damage:5,scale:1.85,slowImmune:!1,isBoss:!0}};class Cm{constructor(t){this.scene=t,this.padMeshes=[],this.animatedObjects=[],this.smokePuffs=[],this.snowSystem=null,this.portalRing=null,this.portalInnerRing=null,this.portalCore=null,this.riftLight=null,this.portalEmbers=[],this.portalFlames=[],this.workshopGear=null}build(){return this.setupLighting(),this.buildSkyAndAurora(),this.buildTerrain(),this.buildPath(),this.buildBuildPads(),this.buildSantasWorkshop(),this.buildKrampusPortal(),this.buildScenery(),this.buildSnowfall(),{padMeshes:this.padMeshes}}setupLighting(){this.scene.background=new qt(726572),this.scene.fog=new Rr(858934,.0145);const t=new Oc(12113151,2767452,1.05);this.scene.add(t);const e=new Vi(14412542,1.55);e.position.set(-18,32,16),e.castShadow=!0,e.shadow.mapSize.width=2048,e.shadow.mapSize.height=2048,e.shadow.camera.near=5,e.shadow.camera.far=85;const n=28;e.shadow.camera.left=-n,e.shadow.camera.right=n,e.shadow.camera.top=n,e.shadow.camera.bottom=-n,e.shadow.bias=-5e-4,this.scene.add(e);const s=new Vi(16758892,.55);s.position.set(24,14,12),this.scene.add(s)}buildSkyAndAurora(){const e=new be,n=new Float32Array(420*3);for(let p=0;p<420;p++){const m=Math.random()*Math.PI*2,_=Math.random()*Math.PI*.42,g=68+Math.random()*14;n[p*3]=g*Math.sin(_)*Math.cos(m),n[p*3+1]=g*Math.cos(_)+4,n[p*3+2]=g*Math.sin(_)*Math.sin(m)}e.setAttribute("position",new We(n,3));const s=new fr({color:14742270,size:.45,transparent:!0,opacity:.85});this.scene.add(new za(e,s));const o=new pe({color:3462041,transparent:!0,opacity:.16,side:we,depthWrite:!1}),r=new pe({color:3718648,transparent:!0,opacity:.13,side:we,depthWrite:!1}),a=new Ds([new T(-42,18,-36),new T(-14,24,-42),new T(16,20,-38),new T(42,26,-32)]),c=new Ls(a,32,3.2,4,!1);c.scale(1,2.2,.25);const l=new E(c,o);this.scene.add(l);const h=new Ds([new T(-36,22,-40),new T(-4,27,-44),new T(24,23,-40),new T(46,21,-34)]),u=new Ls(h,32,2.6,4,!1);u.scale(1,2,.25);const d=new E(u,r);this.scene.add(d),this.animatedObjects.push(p=>{l.position.y=Math.sin(p*.45)*1.2,d.position.y=Math.cos(p*.35)*1.1,o.opacity=.13+Math.sin(p*.7)*.04,r.opacity=.11+Math.cos(p*.6)*.04})}buildTerrain(){const t=new Mn(92,74,48,40);t.rotateX(-Math.PI/2);const e=t.attributes.position;for(let c=0;c<e.count;c++){const l=e.getX(c),h=e.getZ(c),u=Math.max(Math.abs(l)-23,Math.abs(h)-15.5,0);if(u>0){const d=Math.pow(u*.24,1.35)*(.85+.35*Math.sin(l*.25)*Math.cos(h*.25));e.setY(c,d)}else e.setY(c,Math.sin(l*.4)*Math.cos(h*.4)*.04)}t.computeVertexNormals();const n=new j({color:15266815,roughness:.88,metalness:.05}),s=new E(t,n);s.receiveShadow=!0,this.scene.add(s);const o=new Je(4.4,24);o.rotateX(-Math.PI/2);const r=new j({color:8246268,roughness:.12,metalness:.35,emissive:805486,emissiveIntensity:.2}),a=new E(o,r);a.position.set(-16.5,.04,11.2),a.scale.set(1.25,1,.85),a.receiveShadow=!0,this.scene.add(a)}buildPath(){const t=new j({color:8031395,roughness:.9,metalness:.06}),e=new j({color:14870768,roughness:.82}),n=new j({color:9741240,roughness:.85}),s=2.55;for(let o=0;o<Kn.length-1;o++){const r=Kn[o],a=Kn[o+1],c=a.x-r.x,l=a.z-r.z,h=Math.hypot(c,l),u=Math.atan2(c,l),d=new Rt(s,.14,h+s*.72),p=new E(d,t);p.position.set((r.x+a.x)/2,.04,(r.z+a.z)/2),p.rotation.y=u,p.receiveShadow=!0,this.scene.add(p);const m=Math.floor(h/1.45);for(let _=0;_<=m;_++){const g=m===0?.5:_/m,f=r.x+c*g,M=r.z+l*g,y=-l/h,v=c/h,D=new E(new lt(.45+_%2*.12,.52,.08,7),n);if(D.position.set(f+(_%2===0?.35:-.35)*y,.09,M+(_%2===0?.35:-.35)*v),D.receiveShadow=!0,this.scene.add(D),_%2===0)for(const P of[-1,1]){const A=new E(new Ee(.28,0),e);A.scale.set(1.2,.55,1.2),A.position.set(f+P*(s*.58)*y,.12,M+P*(s*.58)*v),A.castShadow=!0,A.receiveShadow=!0,this.scene.add(A)}}}}buildBuildPads(){const t=new j({color:7029795,roughness:.85}),e=new j({color:14251782,roughness:.45,metalness:.35});Rm.forEach(n=>{const s=new ut;s.position.set(n.x,0,n.z);const o=new E(new lt(1.28,1.42,.26,8),t);o.position.y=.13,o.receiveShadow=!0,o.castShadow=!0,s.add(o);const r=new j({color:3718648,emissive:165063,emissiveIntensity:.55,roughness:.35,metalness:.2}),a=new E(new Gt(1.05,.075,8,24),r);a.rotation.x=Math.PI/2,a.position.y=.27,s.add(a);for(let l=0;l<4;l++){const h=l*Math.PI/2+Math.PI/4,u=new E(new Tt(.09,6,6),e);u.position.set(Math.cos(h)*1.12,.28,Math.sin(h)*1.12),s.add(u)}const c=new E(new lt(1.45,1.45,.7,12),new pe({visible:!1}));c.position.y=.35,c.userData={type:"pad",padId:n.id,padData:n,ringMat:r,group:s},s.add(c),this.scene.add(s),this.padMeshes.push(c)})}buildSantasWorkshop(){const t=new ut;t.position.set(21.4,0,6),t.rotation.y=-Math.PI/2;const e=new j({color:8142621,roughness:.82}),n=new j({color:12131356,roughness:.55}),s=new j({color:16708551,roughness:.5}),o=new j({color:16317180,roughness:.75}),r=new j({color:16498468,roughness:.3,metalness:.75}),a=new j({color:16707722,emissive:16096779,emissiveIntensity:1.5,roughness:.2}),c=new E(new Rt(6.8,.7,5.4),new j({color:6583435,roughness:.9}));c.position.y=.35,c.castShadow=!0,c.receiveShadow=!0,t.add(c);const l=new E(new Rt(6.2,3.4,4.8),n);l.position.y=2.4,l.castShadow=!0,l.receiveShadow=!0,t.add(l);for(const S of[-3.1,3.1])for(const x of[-2.4,2.4]){const C=new E(new Rt(.42,3.6,.42),e);C.position.set(S,2.45,x),C.castShadow=!0,t.add(C)}const h=new Ot(5.1,3.1,4);h.rotateY(Math.PI/4);const u=new E(h,o);u.scale.set(1.08,1,.88),u.position.y=5.45,u.castShadow=!0,u.receiveShadow=!0,t.add(u);const d=new E(new Rt(6.5,.32,5.1),s);d.position.y=4.05,t.add(d);const p=new E(new Rt(1.45,2.1,.25),e);p.position.set(0,1.65,2.42),t.add(p);const m=new E(new Gt(.55,.16,8,18),new j({color:1409085,roughness:.65}));m.position.set(0,3.25,2.52),t.add(m);const _=new E(new Pe(.22,0),n);_.position.set(0,2.75,2.64),t.add(_);for(const S of[-1.85,1.85]){const x=new E(new Rt(1.15,1.15,.18),a);x.position.set(S,2.25,2.42),t.add(x);const C=new E(new Rt(1.3,1.3,.12),s);C.position.set(S,2.25,2.38),t.add(C)}const g=new E(new Rt(1,2.8,1),new j({color:10033947,roughness:.85}));g.position.set(1.8,5.8,-.8),g.castShadow=!0,t.add(g);const f=new E(new Rt(1.22,.26,1.22),o);f.position.set(1.8,7.22,-.8),t.add(f);const M=new ut;M.position.set(0,5.05,2.1);const y=new E(new Gt(.62,.12,8,16),r);M.add(y);for(let S=0;S<8;S++){const x=new E(new Rt(.18,.28,.14),r),C=S/8*Math.PI*2;x.position.set(Math.cos(C)*.72,Math.sin(C)*.72,0),x.rotation.z=C,M.add(x)}t.add(M),this.workshopGear=M;const v=new So(16757575,5.5,18,1.4);v.position.set(0,3.6,4),t.add(v);const D=new E(new lt(.11,.11,3.2,10),new j({color:15680580,roughness:.4}));D.position.set(-3.7,1.6,2.2),D.castShadow=!0,t.add(D);const P=new E(new Tt(.28,10,10),r);P.position.set(-3.7,3.3,2.2),t.add(P);const A=[15680580,2278750,3900150,16096779,11032055];for(let S=0;S<6;S++){const x=.45+S%3*.16,C=new E(new Rt(x,x,x),new j({color:A[S%A.length],roughness:.5}));C.position.set(2.9+S%3*.65,x/2+.02,2+Math.floor(S/3)*.65),C.rotation.y=S*.6,C.castShadow=!0,t.add(C)}this.scene.add(t);const I=new pe({color:14870768,transparent:!0,opacity:.55});for(let S=0;S<8;S++){const x=new E(new Tt(.32,8,8),I.clone());x.userData={phase:S/8,baseX:21.4-.8,baseY:7.4,baseZ:6-1.8},this.scene.add(x),this.smokePuffs.push(x)}}buildKrampusPortal(){const t=new ut;t.position.set(-21.6,0,-10),t.rotation.y=Math.PI/2;const e=new j({color:1446426,roughness:.72,metalness:.3,flatShading:!0}),n=new j({color:986130,roughness:.95}),s=new j({color:16739072,emissive:16722432,emissiveIntensity:2.5,roughness:.25}),o=new j({color:16755200,emissive:16729344,emissiveIntensity:2.8,roughness:.2}),r=new j({color:3359061,metalness:.85,roughness:.35}),a=new E(new Je(4.8,16),new j({color:1314838,roughness:.96}));a.rotation.x=-Math.PI/2,a.position.set(0,.08,.6),t.add(a);for(let d=0;d<7;d++){const p=d/7*Math.PI*2+.2,m=2.2+d%3*1.1,_=new E(new Mn(m,.16),s);_.rotation.x=-Math.PI/2,_.rotation.z=p,_.position.set(Math.cos(p)*(m*.5),.1,.4+Math.sin(p)*(m*.5)),t.add(_)}for(const d of[-1,1]){const p=new E(new Ee(1.15,0),e);p.position.set(d*2.25,.55,0),p.scale.set(1.1,.75,1.2),p.castShadow=!0,t.add(p);const m=new E(new Ot(.95,3.2,6),e);m.position.set(d*2.15,1.8,0),m.rotation.z=d*.16,m.castShadow=!0,t.add(m);const _=new E(new Ot(.72,2.8,6),e);_.position.set(d*1.65,3.7,0),_.rotation.z=d*.55,_.castShadow=!0,t.add(_);const g=new E(new Ot(.32,1.6,5),e);g.position.set(d*2.65,3.1,.1),g.rotation.z=d*-.55,t.add(g);const f=new E(new Rt(.14,2.5,.14),s);f.position.set(d*1.72,1.9,.48),f.rotation.z=d*.16,t.add(f);const M=new E(new lt(.18,.28,1.45,7),r);M.position.set(d*2.75,.72,1.95),M.castShadow=!0,t.add(M);const y=new E(new lt(.45,.22,.36,8),r);y.position.set(d*2.75,1.55,1.95),t.add(y);const v=new E(new Ot(.32,.85,6),o);v.position.set(d*2.75,2.08,1.95),t.add(v),this.portalFlames.push(v)}const c=new E(new Ee(.75,0),e);c.position.set(0,4.45,.15),c.scale.set(1.2,.9,.9),t.add(c);for(const d of[-.24,.24]){const p=new E(new Tt(.12,6,6),o);p.position.set(d,4.45,.72),t.add(p);const m=new E(new Gt(.24,.055,5,10),r);m.position.set(d*5.2,3.3,.25),t.add(m)}this.portalRing=new E(new Gt(1.75,.16,10,24),s),this.portalRing.position.set(0,2.05,0),t.add(this.portalRing),this.portalInnerRing=new E(new Gt(1.22,.1,8,20),o),this.portalInnerRing.position.set(0,2.05,.05),t.add(this.portalInnerRing);const l=new pe({color:2753540,transparent:!0,opacity:.9,side:we});this.portalCore=new E(new Je(1.65,22),l),this.portalCore.position.set(0,2.05,-.02),t.add(this.portalCore);const h=new E(new Je(1.05,16),new pe({color:14427686,transparent:!0,opacity:.55,blending:mn,side:we}));h.position.set(0,2.05,.04),t.add(h);for(const[d,p,m]of[[-3.8,-1.6,.4],[3.9,-1.4,-.5]]){const _=new ut;_.position.set(d,0,p);const g=new E(new lt(.14,.34,3.6,6),n);g.position.y=1.8,g.rotation.z=m*.35,g.castShadow=!0,_.add(g);const f=new E(new lt(.05,.13,1.9,5),n);f.position.set(m*1.1,2.9,.2),f.rotation.z=m*1.4,_.add(f),t.add(_)}this.riftLight=new So(16726784,8.5,19,1.35),this.riftLight.position.set(0,2.5,2.2),t.add(this.riftLight);const u=new Pe(.1,0);for(let d=0;d<16;d++){const p=new pe({color:d%2===0?16743168:16722432,transparent:!0,opacity:.85,blending:mn}),m=new E(u,p);m.userData={phase:Math.random(),xOff:(Math.random()-.5)*3.4,zOff:(Math.random()-.5)*2.2,speed:.22+Math.random()*.22},t.add(m),this.portalEmbers.push(m)}this.scene.add(t)}buildScenery(){[[-22,-16],[-15,-16.5],[-8,-17],[0,-16.5],[9,-16],[16,-15.5],[22,-14],[-23,-3],[-21,3],[-22,9],[-18,16],[-10,14.5],[-2,14.5],[6,14.5],[15,15.5],[22,14.5],[25,-4],[25,0],[18,-10],[18,-3],[-18,-14],[-11,-15],[13,-12.5],[17,-7.5],[-10,11.5],[-1,11.5],[9,12.2]].forEach(([s,o],r)=>{const a=.85+r*37%10*.075,c=this.createPineTree(a);c.position.set(s,0,o),c.rotation.y=r*1.1,this.scene.add(c)}),[[-11.8,-8.2],[-8.2,5.8],[.8,-9.8],[10.8,4.2],[16.5,4.2]].forEach(([s,o])=>{const r=this.createLamppost();r.position.set(s,0,o),this.scene.add(r)}),[[-11.8,-11.5],[-2.8,5.8],[7.2,-9.8],[15.8,7.8]].forEach(([s,o],r)=>{const a=this.createCandyCaneProp();a.position.set(s,0,o),a.rotation.y=r*1.4,this.scene.add(a)})}createPineTree(t=1){const e=new ut,n=new E(new lt(.18,.28,1.1,7),new j({color:4927001,roughness:.95}));n.position.y=.55,n.castShadow=!0,e.add(n);const s=new j({color:1332013,roughness:.85}),o=new j({color:15857145,roughness:.78});return[{y:1.55,r:1.35,h:1.65},{y:2.55,r:1.05,h:1.45},{y:3.45,r:.72,h:1.2}].forEach(a=>{const c=new E(new Ot(a.r,a.h,7),s);c.position.y=a.y,c.castShadow=!0,c.receiveShadow=!0,e.add(c);const l=new E(new Ot(a.r*.78,a.h*.55,7),o);l.position.y=a.y+a.h*.24,e.add(l)}),e.scale.setScalar(t),e}createLamppost(){const t=new ut,e=new j({color:1976635,roughness:.5,metalness:.7}),n=new E(new lt(.06,.1,2.7,8),e);n.position.y=1.35,n.castShadow=!0,t.add(n);const s=new E(new Pe(.24,0),new j({color:16707722,emissive:16096779,emissiveIntensity:2}));s.position.y=2.85,t.add(s);const o=new So(16764784,2.2,8.5,1.8);return o.position.y=2.85,t.add(o),t}createCandyCaneProp(){const t=new ut,e=new j({color:14753096,roughness:.35}),n=new j({color:16777215,roughness:.35});for(let o=0;o<6;o++){const r=new E(new lt(.11,.11,.28,8),o%2===0?e:n);r.position.y=.14+o*.28,r.castShadow=!0,t.add(r)}const s=new E(new Gt(.26,.11,8,12,Math.PI),e);return s.position.set(.26,1.8,0),t.add(s),t}buildSnowfall(){const e=new be,n=new Float32Array(900*3),s=new Float32Array(900*3);for(let r=0;r<900;r++)n[r*3]=(Math.random()-.5)*60,n[r*3+1]=Math.random()*24+1,n[r*3+2]=(Math.random()-.5)*46,s[r*3]=(Math.random()-.5)*.7,s[r*3+1]=-(1.4+Math.random()*1.4),s[r*3+2]=(Math.random()-.5)*.7;e.setAttribute("position",new We(n,3));const o=new fr({color:16777215,size:.24,transparent:!0,opacity:.85,depthWrite:!1});this.snowSystem=new za(e,o),this.snowSystem.userData={velocities:s,count:900},this.scene.add(this.snowSystem)}update(t,e){for(const n of this.animatedObjects)n(e);if(this.workshopGear&&(this.workshopGear.rotation.z=e*.9),this.portalRing&&this.portalCore){this.portalRing.rotation.z=-e*1.4,this.portalInnerRing&&(this.portalInnerRing.rotation.z=e*2.5);const n=1+Math.sin(e*4.2)*.07;this.portalCore.scale.setScalar(n)}this.riftLight&&(this.riftLight.intensity=7.5+Math.sin(e*9.5)*1.4+Math.cos(e*15.2)*.8);for(let n=0;n<this.portalFlames.length;n++){const s=this.portalFlames[n],o=.88+Math.sin(e*12+n*2.3)*.2;s.scale.set(1,o,1),s.rotation.y=e*3.2+n}for(const n of this.portalEmbers){const s=(n.userData.phase+e*n.userData.speed)%1;n.position.set(n.userData.xOff+Math.sin(e*2.5+s*8)*.35,.3+s*4.8,n.userData.zOff+Math.cos(e*2.1+s*6)*.3),n.scale.setScalar(Math.max(.2,1-s)),n.material.opacity=(1-s)*.9}for(const n of this.smokePuffs){const s=(n.userData.phase+e*.18)%1;n.position.set(n.userData.baseX+Math.sin(e*1.5+s*6)*.35+s*1.4,n.userData.baseY+s*3.8,n.userData.baseZ+Math.cos(e+s*5)*.25);const o=.6+s*1.9;n.scale.setScalar(o),n.material.opacity=(1-s)*.45}if(this.snowSystem){const n=this.snowSystem.geometry.attributes.position,s=this.snowSystem.userData.velocities,o=this.snowSystem.userData.count;for(let r=0;r<o;r++){let a=n.getX(r)+(s[r*3]+Math.sin(e+r)*.25)*t,c=n.getY(r)+s[r*3+1]*t,l=n.getZ(r)+s[r*3+2]*t;c<.1&&(c=22+Math.random()*4,a=(Math.random()-.5)*60,l=(Math.random()-.5)*46),n.setXYZ(r,a,c,l)}n.needsUpdate=!0}}}const bt={snow:()=>new j({color:16317180,roughness:.72}),ice:()=>new j({color:8246268,emissive:165063,emissiveIntensity:.35,roughness:.18,metalness:.25}),crystal:()=>new j({color:12248829,emissive:3718648,emissiveIntensity:.8,roughness:.1,metalness:.45}),wood:()=>new j({color:8736039,roughness:.8}),darkWood:()=>new j({color:6042649,roughness:.85}),gunmetal:()=>new j({color:3359061,roughness:.38,metalness:.82}),darkIron:()=>new j({color:1976635,roughness:.4,metalness:.85}),steel:()=>new j({color:9741240,roughness:.28,metalness:.85}),brass:()=>new j({color:14251782,roughness:.3,metalness:.82}),gold:()=>new j({color:16498468,emissive:11817737,emissiveIntensity:.3,roughness:.22,metalness:.9}),red:()=>new j({color:14427686,roughness:.42}),crimson:()=>new j({color:10033947,roughness:.42}),green:()=>new j({color:1409085,roughness:.75}),silver:()=>new j({color:14870768,roughness:.22,metalness:.88}),carrot:()=>new j({color:16347926,roughness:.6}),coal:()=>new j({color:1976635,roughness:.85}),ember:()=>new j({color:16743168,emissive:16347926,emissiveIntensity:2.1,roughness:.25}),starGold:()=>new j({color:16707722,emissive:16436245,emissiveIntensity:2,roughness:.2}),starCyan:()=>new j({color:14742270,emissive:3718648,emissiveIntensity:2.4,roughness:.15}),starPlasma:()=>new j({color:16446975,emissive:12616956,emissiveIntensity:2.8,roughness:.1}),glass:()=>new j({color:14742270,transparent:!0,opacity:.42,roughness:.08,metalness:.15})};function Ki(i){i.traverse(t=>{t.isMesh&&(t.castShadow=!0,t.receiveShadow=!0)})}function Gc(i,t,e){const n=new ut,s=new E(new Gt(i,.065,8,18),t);s.rotation.y=Math.PI/2,n.add(s);const o=new E(new lt(.09,.09,.18,10),e);o.rotation.z=Math.PI/2,n.add(o);for(let r=0;r<6;r++){const a=new E(new lt(.028,.028,i*1.9,6),t);a.rotation.x=r/6*Math.PI,n.add(a)}return n}function gr(i,t=0){switch(i){case"snowball":return Za(t);case"candycane":return Pm(t);case"tinsel":return Im(t);case"snowglobe":return Dm(t);case"nutcracker":return Lm(t);default:return Za(t)}}function Za(i){const t=new ut,e=new ut;t.add(e);const n=bt.snow(),s=bt.wood(),o=bt.gunmetal(),r=bt.steel(),a=bt.brass(),c=bt.gold(),l=bt.ice(),h=bt.crystal(),u=.96+i*.08,d=new E(new lt(u*.92,u,.34,12),i===2?l:s);d.position.y=.17,t.add(d);const p=new E(new Gt(u*.88,.065,8,22),i===2?c:o);p.rotation.x=Math.PI/2,p.position.y=.34,t.add(p),e.position.y=.36;const m=i===0?s:i===1?o:r;for(const tt of[-.46,.46]){const it=new E(new Rt(.14,.56,1.28),m);it.position.set(tt,.34,.02),e.add(it);const at=new E(new lt(.12,.12,.22,10),i>=1?c:a);at.rotation.z=Math.PI/2,at.position.set(tt,.58,.12),e.add(at)}const _=new E(new Rt(.95,.18,1.2),o);if(_.position.set(0,.14,.02),e.add(_),i<2)for(const tt of[-.58,.58]){const it=Gc(.32,s,a);it.position.set(tt,.24,.15),e.add(it)}else{const tt=new E(new Rt(1.38,.85,.12),r);tt.position.set(0,.68,.52),tt.rotation.x=-.18,e.add(tt);const it=new E(new Rt(1.44,.1,.15),c);it.position.set(0,1.08,.45),it.rotation.x=-.18,e.add(it)}[[-.25,.32,-.52],[-.02,.32,-.52],[-.13,.5,-.52]].forEach(([tt,it,at])=>{const wt=new E(new Tt(.13,8,8),i===2?h:n);wt.position.set(tt,it,at),e.add(wt)});const f=new ut;f.position.set(.32,.24,-.56);const M=new ut;f.add(M);const y=new E(new Tt(.25,10,8),n);y.position.y=.25,M.add(y);const v=new ut;v.position.set(0,.56,0),M.add(v);const D=new E(new Tt(.18,10,8),n);D.position.y=.04,v.add(D);const P=new E(new Ot(.04,.18,6),bt.carrot());P.rotation.x=Math.PI/2,P.position.set(0,.04,.2),v.add(P);for(const tt of[-.06,.06]){const it=new E(new Tt(.025,6,6),bt.coal());it.position.set(tt,.09,.155),v.add(it)}if(i===0){const tt=new E(new Ot(.17,.26,8),bt.red());tt.position.y=.26,v.add(tt)}else if(i===1){const tt=new E(new lt(.14,.15,.28,10),bt.darkIron());tt.position.y=.29,v.add(tt);const it=new E(new lt(.24,.24,.04,10),bt.darkIron());it.position.y=.16,v.add(it)}else{const tt=new E(new Gt(.15,.04,6,12),c);tt.rotation.x=Math.PI/2,tt.position.y=.22,v.add(tt)}const A=tt=>{const it=new ut;it.position.set(tt*.21,.36,.04);const at=new E(new lt(.024,.028,.34,6),s);at.rotation.x=Math.PI/2-.12,at.position.set(tt*-.02,-.02,.15),it.add(at);const wt=new E(new Tt(.055,7,7),bt.red());return wt.position.set(tt*-.03,-.04,.31),it.add(wt),M.add(it),it},I=A(-1),S=A(1);e.add(f);const x=new ut;x.position.set(.08,.56,-.22);const C=new E(new Gt(.13,.026,6,14),i>=1?c:a);C.rotation.y=Math.PI/2,x.add(C);const O=new E(new lt(.018,.018,.26,6),r);x.add(O),e.add(x);const B=new ut;B.position.set(.52,.34,-.22);const Y=new E(new lt(.022,.022,.34,6),r);Y.position.y=.17,B.add(Y);const W=new E(new Tt(.058,8,8),bt.red());W.position.y=.34,B.add(W),e.add(B);const X={kind:"snowman",torso:M,head:v,leftArm:I,rightArm:S,lever:B,crank:x,crankAngle:0},Q=new ut;Q.position.set(0,.62,.14),e.add(Q);const V=(tt,it,at,wt,At,k)=>{const K=new ut;K.position.set(tt,0,0),K.rotation.x=-.58;const J=new E(new Tt(wt*1.05,12,10),At);J.position.z=-.18,K.add(J);const $=new E(new lt(at,wt,it,14),At);$.rotation.x=Math.PI/2,$.position.z=it*.42,K.add($);for(const re of[.15,.55,.92]){const Xt=new E(new Gt(at+(wt-at)*(1-re)+.03,.045,8,16),k);Xt.position.z=it*re-.05,K.add(Xt)}const vt=new E(new lt(at*.78,at*.78,.12,12),bt.darkIron());vt.rotation.x=Math.PI/2,vt.position.z=it*.9,K.add(vt);const It=new E(new Tt(at*.68,10,10),i===2?h:n);It.position.z=it*.88,K.add(It);const Ut=new E(new lt(.065,.065,it*.72,8),r);Ut.rotation.x=Math.PI/2,Ut.position.set(0,-wt-.06,it*.3),K.add(Ut),Q.add(K)};return i===0?V(0,1.15,.25,.34,o,a):i===1?V(0,1.38,.28,.38,o,c):(V(-.34,1.5,.25,.33,l,c),V(.34,1.5,.25,.33,l,c)),Ki(t),{root:t,turret:e,barrel:Q,crewRig:X,baseBarrelZ:.14,muzzleOffset:new T(0,1.75,1.05)}}function Pm(i){const t=new ut,e=new ut;t.add(e);const n=bt.red(),s=bt.snow(),o=bt.gold(),r=bt.wood(),a=bt.steel(),c=new E(new lt(.68,.84,.42,12),n);c.position.y=.21,t.add(c);const l=new E(new lt(.54,.64,.48,12),s);if(l.position.y=.66,t.add(l),i>=1){const At=new E(new Gt(.6,.08,8,18),o);At.rotation.x=Math.PI/2,At.position.y=.92,t.add(At)}e.position.y=1.1;const h=new E(new Rt(.78,.26,1.38),i===2?o:r);h.position.z=-.08,e.add(h);const u=new ut;u.position.set(0,.13,-.62);const d=new j({color:16639626,roughness:.6}),p=i===2?bt.crimson():bt.green(),m=bt.brass(),_=new ut;u.add(_);const g=new E(new Ot(.24,.54,9),p);g.position.y=.27,_.add(g);const f=new E(new Gt(.18,.04,6,12),bt.darkIron());f.rotation.x=Math.PI/2,f.position.y=.22,_.add(f);const M=new E(new Rt(.09,.09,.06),o);M.position.set(0,.22,.19),_.add(M);const y=new E(new Gt(.15,.045,6,12),i>=1?o:s);y.rotation.x=Math.PI/2,y.position.y=.48,_.add(y);const v=At=>{const k=new ut;if(k.position.set(At*.2,.45,.02),i===2){const $=new E(new Tt(.09,7,7),o);k.add($)}const K=new E(new lt(.05,.045,.34,6),p);K.rotation.x=Math.PI/2-.18,K.position.set(At*-.02,-.04,.15),k.add(K);const J=new E(new Tt(.058,6,6),n);return J.position.set(At*-.03,-.07,.31),k.add(J),_.add(k),k},D=v(-1),P=v(1),A=new ut;A.position.set(0,.56,0),_.add(A);const I=new E(new Tt(.18,10,10),d);I.position.y=.1,A.add(I);for(const At of[-1,1]){const k=new E(new Ot(.052,.22,5),d);k.position.set(At*.185,.15,0),k.rotation.z=At*-.45,A.add(k);const K=new E(new Tt(.026,6,6),bt.darkIron());K.position.set(At*.065,.12,.16),A.add(K)}if(i>=1){const At=i===2?o:m;for(const k of[-.075,.075]){const K=new E(new Gt(.05,.016,6,10),At);K.position.set(k,.18,.17),A.add(K);const J=new E(new Je(.045,8),bt.ice());J.position.set(k,.18,.175),A.add(J)}}const S=new E(new Gt(.17,.045,6,12),s);S.rotation.x=Math.PI/2,S.position.y=.23,A.add(S);const x=new E(new Ot(.17,.44+i*.06,8),i===0?bt.green():n);x.position.set(0,.44,-.05),x.rotation.x=-.25,A.add(x);const C=new E(new Tt(.06,8,8),i===2?bt.starGold():o);C.position.set(0,.64+i*.05,-.11),A.add(C),e.add(u);const O=new ut;O.position.set(-.22,.16,-.26);const B=new E(new lt(.025,.025,.36,6),a);B.position.y=.18,O.add(B);const Y=new E(new Tt(.065,8,8),n);Y.position.y=.36,O.add(Y),e.add(O);const W=new ut;W.position.set(.24,.42,-.24);const X=new E(new Gt(.14,.028,6,14),i===2?o:m);X.rotation.y=Math.PI/2,W.add(X);const Q=new E(new lt(.02,.02,.28,6),a);W.add(Q);const V=new E(new lt(.025,.025,.12,6),n);V.rotation.z=Math.PI/2,V.position.set(.06,.13,0),W.add(V),e.add(W);const tt={kind:"elf",torso:_,head:A,leftArm:D,rightArm:P,lever:O,crank:W,crankAngle:0},it=(At,k=1)=>{const K=new E(new Gt(.82*k,.095,8,18,Math.PI*.85),n);K.rotation.x=Math.PI/2,K.rotation.z=-Math.PI*.92,K.position.set(0,At,.28),e.add(K);const J=new E(new Gt(.82*k,.1,6,12,Math.PI*.25),s);J.rotation.x=Math.PI/2,J.rotation.z=-Math.PI*.62,J.position.set(0,At,.28),e.add(J)};it(.14,1),i>=1&&it(.42,.92);const at=new ut;e.add(at);let wt=null;if(i<2){const At=new E(new lt(.09,.12,1.45,10),i===1?o:a);if(At.rotation.x=Math.PI/2,At.position.set(0,.26,.5),at.add(At),i===1){const k=new E(new lt(.3,.3,.24,14),n);k.rotation.z=Math.PI/2,k.position.set(0,.58,.05),at.add(k);const K=new E(new lt(.17,.17,.26,14),s);K.rotation.z=Math.PI/2,K.position.set(0,.58,.05),at.add(K)}}else{wt=new ut,wt.position.set(0,.34,0),at.add(wt);const At=.18;for(let J=0;J<3;J++){const $=Math.PI/2+J*Math.PI*2/3,vt=Math.cos($)*At,It=Math.sin($)*At,Ut=new E(new lt(.085,.095,1.65,8),J===0?o:n);Ut.rotation.x=Math.PI/2,Ut.position.set(vt,It,.6),wt.add(Ut)}for(const J of[.22,1.05]){const $=new E(new lt(.31,.31,.12,14),o);$.rotation.x=Math.PI/2,$.position.set(0,0,J),wt.add($)}const k=new E(new lt(.06,.06,1.55,8),a);k.rotation.x=Math.PI/2,k.position.set(0,0,.55),wt.add(k);const K=new E(new Pe(.18,0),bt.starGold());K.position.set(0,.78,.2),e.add(K)}return Ki(t),{root:t,turret:e,barrel:at,spinner:wt,crewRig:tt,baseBarrelZ:0,muzzleOffset:new T(0,1.45,1.2)}}function Im(i){const t=new ut,e=new ut;t.add(e);const n=i===2?bt.crystal():i===1?bt.silver():bt.green(),s=bt.gold(),o=bt.red(),r=i===0?bt.starGold():i===1?bt.starCyan():bt.starPlasma(),a=new E(new lt(.68,.52,.62,10),i===2?s:o);a.position.y=.31,t.add(a);const c=i===0?3:i===1?4:5;for(let m=0;m<c;m++){const _=.94-m*.15+i*.04,g=.85,f=.92+m*.52,M=new E(new Ot(_,g,8),n);M.position.y=f,t.add(M);const y=new E(new Gt(_*.74,.055+i*.01,6,16),r);y.rotation.x=Math.PI/2,y.position.y=f-.18,t.add(y)}const l=new ut,h=.92+(c-1)*.52+.68;l.position.y=h*.62;const u=4+i*2,d=i===0?[16436245,16096779,15680580,16707722]:i===1?[3718648,8246268,2282478,14742270]:[12616956,15235577,6333946,16777215];for(let m=0;m<u;m++){const _=m/u*Math.PI*2,g=.9+i*.14,f=d[m%d.length],M=new E(new Tt(.13+i*.025,10,10),new j({color:f,emissive:f,emissiveIntensity:1.4+i*.4,roughness:.15}));M.position.set(Math.cos(_)*g,Math.sin(m*1.5)*.35,Math.sin(_)*g),l.add(M)}t.add(l);const p=new E(new Pe(.32+i*.09,0),r);if(p.position.y=h,e.add(p),i>=1){const m=new E(new Gt(.46+i*.08,.055,8,18),r);m.position.y=h,e.add(m)}if(i===2){const m=new E(new Gt(.62,.05,8,18),s);m.rotation.y=Math.PI/2,m.position.y=h,e.add(m)}return Ki(t),{root:t,turret:e,ornamentRing:l,ornamentBaseY:l.position.y,baseBarrelZ:0,muzzleOffset:new T(0,h,0)}}function Dm(i){const t=new ut,e=new ut;t.add(e);const n=i===2?bt.gold():bt.brass(),s=bt.ice(),o=bt.crystal(),r=new E(new lt(.68,.88,.65,12),n);r.position.y=.32,t.add(r);const a=new E(new lt(.45,.62,.42,12),bt.darkIron());a.position.y=.84,t.add(a);const c=1.65+i*.14,l=.68+i*.08,h=new E(new Tt(l,18,16),bt.glass());h.position.y=c,t.add(h);const u=new E(i===2?new Pe(.42,0):new Ot(.28,.65,6),o);u.position.y=c,e.add(u);const d=new ut;d.position.y=c;const p=i===0?3:i===1?6:8;for(let m=0;m<p;m++){const _=m/p*Math.PI*2,g=l+.25+i*.08,f=new E(new Pe(.11+i*.025,0),s);f.scale.set(.6,1.8,.6),f.position.set(Math.cos(_)*g,0,Math.sin(_)*g),d.add(f)}if(i>=1){const m=new E(new Gt(l+.22,.04,8,22),n);m.rotation.x=Math.PI/2,d.add(m)}return t.add(d),Ki(t),{root:t,turret:e,ornamentRing:d,baseBarrelZ:0,muzzleOffset:new T(0,c,0)}}function Lm(i){const t=new ut,e=new ut;t.add(e);const n=i===2?bt.crimson():bt.red(),s=bt.gold(),o=bt.brass(),r=bt.gunmetal(),a=bt.darkIron(),c=bt.wood(),l=bt.ember(),h=new E(new lt(.98,1.08,.28,10),i===2?r:bt.darkWood());if(h.position.y=.14,t.add(h),i>=1){const J=new E(new Gt(.95,.06,8,20),s);J.rotation.x=Math.PI/2,J.position.y=.28,t.add(J)}e.position.y=.28;const u=new E(new Rt(.72,.24,1.65),c);u.position.set(0,.36,-.05),e.add(u);for(const J of[-.36,.36]){const $=new E(new Rt(.14,.54,1.25),i===2?s:c);$.position.set(J,.62,.12),e.add($)}const d=.44+i*.05;for(const J of[-.56,.56]){const $=Gc(d,i===2?s:c,i>=1?s:o);$.position.set(J,d,.28),e.add($)}if(i>=1){const J=new E(new Rt(1.18+i*.16,.92,.12),i===2?n:r);J.position.set(0,.88,.55),J.rotation.x=-.12,e.add(J);const $=new E(new Rt(1.24+i*.16,.1,.15),s);$.position.set(0,1.32,.5),e.add($)}const p=new E(new Tt(.24+i*.05,10,8),l);p.position.set(0,.58,-.35),e.add(p);const m=new ut;m.position.set(.42,.28,-.68);const _=new ut;m.add(_);const g=new E(new lt(.22,.26,.62,10),n);g.position.y=.36,_.add(g);for(const J of[-.23,.23]){const $=new E(new Tt(.085,7,7),s);$.position.set(J,.62,0),_.add($)}const f=new ut;f.position.set(0,.72,0),_.add(f);const M=new E(new lt(.18,.18,.3,10),new j({color:16639626,roughness:.65}));M.position.y=.1,f.add(M);for(const J of[-.06,.06]){const $=new E(new Tt(.025,6,6),a);$.position.set(J,.14,.17),f.add($)}const y=new E(new Ot(.13,.24,6),bt.snow());y.rotation.x=Math.PI,y.position.set(0,-.05,.14),f.add(y);const v=new E(new lt(.2,.17,.42+i*.08,10),i===2?s:a);v.position.y=.43,f.add(v);const D=J=>{const $=new ut;$.position.set(J*.22,.56,.03);const vt=new E(new lt(.055,.05,.38,7),n);vt.rotation.x=Math.PI/2-.12,vt.position.set(J*-.02,-.03,.17),$.add(vt);const It=new E(new lt(.06,.06,.06,7),s);It.rotation.x=Math.PI/2-.12,It.position.set(J*-.02,-.05,.31),$.add(It);const Ut=new E(new Tt(.06,7,7),bt.snow());return Ut.position.set(J*-.03,-.06,.37),$.add(Ut),_.add($),$},P=D(-1),A=D(1);e.add(m);const I=new ut;I.position.set(.2,.78,-.28);const S=new E(new Gt(.14,.028,6,14),i>=1?s:o);S.rotation.y=Math.PI/2,I.add(S);const x=new E(new lt(.02,.02,.28,6),bt.steel());I.add(x),e.add(I);const C=new ut;C.position.set(.62,.52,-.3);const O=new E(new lt(.025,.025,.42,6),bt.steel());O.position.y=.21,C.add(O);const B=new E(new Tt(.068,8,8),s);B.position.y=.42,C.add(B),e.add(C);const Y={kind:"nutcracker",torso:_,head:f,beard:y,leftArm:P,rightArm:A,lever:C,crank:I,crankAngle:0},W=new ut;W.position.set(0,.88,.15),e.add(W);const X=1.65+i*.28,Q=i===0?r:i===1?a:r,V=i===0?o:s,tt=new E(new lt(.19+i*.03,.32+i*.04,X,14),Q);tt.rotation.x=Math.PI/2-.12,tt.position.set(0,.1,X*.38),W.add(tt);const it=new E(new Tt(.33+i*.04,12,10),Q);it.position.set(0,.02,-.25),W.add(it);const at=new E(new Tt(.13,8,8),V);at.position.set(0,0,-.62),W.add(at);for(const J of[.15,.48,.82]){const $=(.32+i*.04)*(1-J*.35),vt=new E(new Gt($,.045,8,16),V);vt.position.set(0,.02+J*.2,-.1+J*X*.92),W.add(vt)}const wt=-.1+X*.95,At=.04+X*.12,k=new E(new lt(.28+i*.04,.22+i*.03,.28,12),V);k.rotation.x=Math.PI/2-.12,k.position.set(0,At,wt),W.add(k);const K=new E(new Je(.17+i*.03,12),l);if(K.position.set(0,At+.02,wt+.14),W.add(K),i>=1)for(const J of[-.34,.34]){const $=new E(new lt(.075,.075,X*.55,8),i===2?s:bt.steel());$.rotation.x=Math.PI/2-.12,$.position.set(J,.06,X*.2),W.add($)}if(i===2)for(const J of[-.28,.28])for(const $ of[.4,.85,1.3]){const vt=new E(new Rt(.08,.12,.18),l);vt.position.set(J,.1+$*.11,$),W.add(vt)}return Ki(t),{root:t,turret:e,barrel:W,crewRig:Y,baseBarrelZ:.15,muzzleOffset:new T(0,1.38,X+.35)}}function Vc(i,t,e,n){if(!i)return;const s=n>0,o=Math.sin(n*Math.PI);if(i.kind==="elf"){i.crankAngle+=t*(s?16:1.8),i.crank.rotation.x=i.crankAngle;const r=s?.35:.1;i.rightArm.rotation.x=Math.sin(i.crankAngle)*r,i.rightArm.position.y=.45+Math.cos(i.crankAngle)*(s?.045:.012);const a=Math.sin(e*2.2)*.15,c=s?-.6*o:a;i.lever.rotation.x=c,i.leftArm.rotation.x=c*.75,i.torso.rotation.x=.06+(s?-.14*o:Math.sin(e*2.8)*.03),i.head.rotation.y=s?0:Math.sin(e*1.7)*.2,i.head.rotation.x=s?.12*o:Math.sin(e*2.2)*.05}else{i.crankAngle+=t*(s?7.5:1.4),i.crank.rotation.x=i.crankAngle;const r=i.kind==="nutcracker"?.56:.36,a=s?.24:.12;i.leftArm.rotation.x=Math.sin(i.crankAngle)*a,i.leftArm.position.y=r+Math.cos(i.crankAngle)*(s?.035:.014);const c=Math.sin(e*1.9)*.12,l=s?-.68*o:c;i.lever.rotation.x=l,i.rightArm.rotation.x=l*.82,i.torso.rotation.x=s?-.18*o:Math.sin(e*2.1)*.03,i.head.rotation.y=s?0:Math.sin(e*1.4)*.18,i.head.rotation.x=s?.15*o:Math.sin(e*1.9)*.04,i.beard&&(i.beard.position.y=-.05-(s?Math.abs(Math.sin(e*34))*.05:0))}}function Wc(i,t,e,n,s,o=0,r=!1,a=!1,c=0){const l=s+o;if(t==="tinsel"){const m=l*.42%1,_=m>.65?Math.sin((m-.65)/.35*Math.PI):0;i.turret.rotation.y+=n*(1.1+_*5.2),a||(i.turret.position.y=_*.1+Math.sin(l*2.2)*.025,i.turret.scale.setScalar(1+_*.14)),i.ornamentRing&&(i.ornamentRing.rotation.y+=n*(.9+_*2.4),i.ornamentRing.position.y=(i.ornamentBaseY??i.ornamentRing.position.y)+Math.sin(l*2.4)*.06);return}if(t==="snowglobe"){i.turret.rotation.y=-l*.9,a||(i.turret.position.y=Math.sin(l*1.8)*.085,i.turret.rotation.z=Math.sin(l*1.1)*.14,i.turret.scale.setScalar(1+Math.sin(l*1.8)*.035)),i.ornamentRing&&(i.ornamentRing.rotation.y=l*(.95+e*.35),i.ornamentRing.rotation.x=Math.sin(l*.9)*.24,i.ornamentRing.rotation.z=Math.cos(l*.75)*.18);return}if(r||a){i._idlePhys&&(i._idlePhys.yawVel=0,i._idlePhys.elevVel=0);return}i._idlePhys||(i._idlePhys={yawVel:0,elevVel:0});const h=i._idlePhys,u=(m,_,g)=>{let f=m-i.turret.rotation.y;for(;f>Math.PI;)f-=Math.PI*2;for(;f<-Math.PI;)f+=Math.PI*2;const M=f*_-h.yawVel*g;h.yawVel+=M*n,i.turret.rotation.y+=h.yawVel*n},d=(m,_,g)=>{if(!i.barrel)return;const M=(m-i.barrel.rotation.x)*_-h.elevVel*g;h.elevVel+=M*n,i.barrel.rotation.x+=h.elevVel*n},p=1+e*.22;if(t==="snowball"){const m=Math.sin(l*.28)*.14;if(u(c+m,8/p,3.2),i.barrel){const _=Math.floor(l*.36)%2===0?.13:-.15;d(_,9.5/p,3.3),i.barrel.position.z=i.baseBarrelZ??.14}return}if(t==="candycane"){const m=Math.floor(l*.55)%4;if(u(c+[0,.44,0,-.44][m],42,8.6),i.spinner){const g=l*.45%1,f=g>.72?Math.sin((g-.72)/.28*Math.PI)*9.5:.25;i.spinner.rotation.z+=n*f}return}if(t==="nutcracker"){const m=Math.floor(l*.22)%2===0?-.22:.22;if(u(c+m,5.5/p,2.5),i.barrel){const _=l*.32%1,g=_>.78?Math.sin((_-.78)/.22*Math.PI):0,f=(i.baseBarrelZ??.15)-g*.14;i.barrel.position.z+=(f-i.barrel.position.z)*Math.min(1,n*4.5),d(-g*.09,7.5/p,2.9)}}}class Um{constructor(t,e,n){this.typeId=t,this.config=sn[t],this.padId=e.id,this.position=new T(e.x,.26,e.z),this.scene=n,this.tierIndex=0,this.totalInvested=this.config.baseCost,this.targetMode="first",this.cooldown=0,this.kills=0,this.recoil=0,this.buildPop=.01,this.idlePhase=Math.random()*Math.PI*2,this.idleBaseYaw=Math.random()*Math.PI*2,this.group=new ut,this.group.position.copy(this.position),this.scene.add(this.group),this.modelParts=null,this.rebuildModel()}get stats(){return this.config.tiers[this.tierIndex]}get nextTier(){return this.tierIndex<this.config.tiers.length-1?this.config.tiers[this.tierIndex+1]:null}get sellValue(){return Math.round(this.totalInvested*In.sellRefundRatio)}disposeModel(t){if(!t)return;const e=new Set,n=new Set;t.traverse(s=>{s.isMesh&&(s.geometry&&!e.has(s.geometry)&&(s.geometry.dispose(),e.add(s.geometry)),s.material&&(Array.isArray(s.material)?s.material:[s.material]).forEach(r=>{n.has(r)||(r.dispose(),n.add(r))}))})}rebuildModel(){this.modelParts&&(this.group.remove(this.modelParts.root),this.disposeModel(this.modelParts.root)),this.modelParts=gr(this.typeId,this.tierIndex),this.modelParts.turret&&this.typeId!=="tinsel"&&this.typeId!=="snowglobe"&&(this.modelParts.turret.rotation.y=this.idleBaseYaw),this.group.add(this.modelParts.root),this.modelParts.root.traverse(t=>{t.isMesh&&(t.userData.type="tower",t.userData.tower=this)}),this.buildPop=.35}upgrade(){return this.nextTier?(this.totalInvested+=this.nextTier.upgradeCost,this.tierIndex++,this.rebuildModel(),!0):!1}getMuzzleWorldPos(){const t=this.modelParts.muzzleOffset.clone();return this.modelParts.turret&&t.applyAxisAngle(new T(0,1,0),this.modelParts.turret.rotation.y),this.position.clone().add(t)}getForwardDir(){const t=this.modelParts.turret?this.modelParts.turret.rotation.y:0;return new T(Math.sin(t),.18,Math.cos(t)).normalize()}findTarget(t){const e=this.stats.range*this.stats.range;let n=null,s=-1/0;for(const o of t){if(o.dead||o.reachedEnd||o.isFlying&&this.config.canHitAir===!1)continue;const r=o.position.x-this.position.x,a=o.position.z-this.position.z,c=r*r+a*a;if(c>e)continue;let l=0;this.targetMode==="first"?l=o.pathProgress:this.targetMode==="strong"?l=o.hp+(o.isBoss?1e4:0):l=-c,l>s&&(s=l,n=o)}return n}update(t,e,n,s){if(this.buildPop<1){this.buildPop=Math.min(1,this.buildPop+t*4.2);const r=.5+.5*Math.sin(this.buildPop*Math.PI/2);this.modelParts.root.scale.setScalar(r)}this.cooldown>0&&(this.cooldown-=t);const o=this.findTarget(n);if(Wc(this.modelParts,this.typeId,this.tierIndex,t,e,this.idlePhase,!!o,this.recoil>0,this.idleBaseYaw),this.recoil>0){this.recoil=Math.max(0,this.recoil-t*3.8);const r=Math.sin(this.recoil*Math.PI*.5);if(this.modelParts.barrel){const a=this.modelParts.baseBarrelZ??0,c=this.typeId==="nutcracker"?.42:this.typeId==="snowball"?.3:.2;this.modelParts.barrel.position.z=a-r*c,this.typeId==="nutcracker"||this.typeId==="snowball"?(this.modelParts.barrel.rotation.x=-r*(this.typeId==="nutcracker"?.22:.18),this.modelParts.turret.rotation.x=-r*.09):this.modelParts.spinner&&(this.modelParts.spinner.rotation.z+=t*18)}else if(this.typeId==="tinsel"||this.typeId==="snowglobe"){const a=1+r*.28;this.modelParts.turret.scale.setScalar(a)}}else this.modelParts.barrel&&o&&(this.modelParts.barrel.rotation.x=0),this.modelParts.turret&&(this.modelParts.turret.rotation.x=0,this.typeId!=="tinsel"&&this.typeId!=="snowglobe"&&this.modelParts.turret.scale.setScalar(1));if(Vc(this.modelParts.crewRig,t,e,this.recoil),!!o){if(this.typeId!=="tinsel"&&this.typeId!=="snowglobe"){let a=Math.atan2(o.position.x-this.position.x,o.position.z-this.position.z)-this.modelParts.turret.rotation.y;for(;a>Math.PI;)a-=Math.PI*2;for(;a<-Math.PI;)a+=Math.PI*2;this.modelParts.turret.rotation.y+=a*Math.min(1,t*12),this.idleBaseYaw=this.modelParts.turret.rotation.y}this.cooldown<=0&&(this.cooldown=1/this.stats.fireRate,this.recoil=1,s.onTowerFire(this,o,n))}}destroy(){this.modelParts&&this.disposeModel(this.modelParts.root),this.scene.remove(this.group)}}function rn(i){i.traverse(t=>{t.isMesh&&(t.castShadow=!0,t.receiveShadow=!0)})}function Dr({side:i=1,scale:t=1,mat:e,ridgeMat:n=null,curlOut:s=.55,sweepBack:o=.72,rise:r=.75,tipHook:a=.35}){const c=new ut,l=[new T(0,0,0),new T(i*.14*t,.28*r*t,-.04*t),new T(i*.34*s*t,.58*r*t,-.22*o*t),new T(i*.58*s*t,.68*r*t,-.52*o*t),new T(i*.76*s*t,(.58*r+a*.45)*t,-.78*o*t),new T(i*.88*s*t,(.48*r+a*.85)*t,-.68*o*t)],h=new Ds(l),u=12,d=.115*t,p=new T(0,1,0);for(let m=0;m<u;m++){const _=m/u,g=(m+1)/u,f=h.getPoint(_),M=h.getPoint(g),y=new T().subVectors(M,f),v=y.length(),D=d*Math.pow(1-_,.82),P=m===u-1?.004*t:d*Math.pow(1-g,.82),A=new lt(P,D,v*1.08,8),I=new E(A,e);if(I.position.copy(f).add(M).multiplyScalar(.5),I.quaternion.setFromUnitVectors(p,y.clone().normalize()),c.add(I),n&&m>=1&&m<=6&&m%2===1){const S=new E(new Gt(D*1.02,D*.14,5,10),n);S.position.copy(f),S.quaternion.setFromUnitVectors(new T(0,0,1),y.clone().normalize()),c.add(S)}}return c}function Xc(i){switch(i){case"imp":return Ja();case"gingerbread":return Nm();case"wraith":return Fm();case"coalGolem":return Om();case"coalMini":return Bm();case"acolyte":return zm();case"snowBat":return Hm();case"krampusCrow":return Gm();case"evilSnowman":return Vm();case"krampus":return km();default:return Ja()}}function Ja(){const i=new ut,t=new j({color:14427686,roughness:.55}),e=new j({color:10033947,roughness:.6}),n=new j({color:3621201,roughness:.72}),s=new j({color:16317180,roughness:.8}),o=new j({color:15857145,roughness:.38}),r=new j({color:16498468,metalness:.8,roughness:.25}),a=new j({color:16707722,emissive:16436245,emissiveIntensity:2.2});for(const f of[-.14,.14]){const M=new E(new lt(.08,.07,.35,7),n);M.position.set(f,.18,0),i.add(M)}const c=new E(new Ot(.36,.68,8),n);c.position.y=.54,i.add(c);const l=new E(new Gt(.28,.055,6,14),r);l.rotation.x=Math.PI/2,l.position.y=.45,i.add(l);for(const f of[-1,1]){const M=new E(new Tt(.08,7,7),n);M.position.set(f*.2,.72,0),i.add(M);const y=new E(new lt(.055,.048,.24,7),t);y.position.set(f*.27,.61,.04),y.rotation.z=f*.42,y.rotation.x=-.35,i.add(y);const v=new E(new lt(.046,.04,.22,7),t);v.position.set(f*.3,.56,.19),v.rotation.x=Math.PI/2-.25,v.rotation.z=f*-.18,i.add(v);const D=new E(new Tt(.058,7,7),t);D.position.set(f*.28,.57,.3),i.add(D)}const h=new E(new Tt(.28,12,10),t);h.scale.set(1,.96,1.08),h.position.y=.98,i.add(h);const u=new E(new Ot(.14,.2,6),t);u.rotation.x=Math.PI*.78,u.position.set(0,.82,.22),i.add(u);const d=new E(new Ot(.065,.18,6),e);d.rotation.x=Math.PI/2-.25,d.position.set(0,.97,.33),i.add(d);const p=new E(new Rt(.22,.055,.06),new j({color:1579035}));p.position.set(0,.88,.25),i.add(p);for(const f of[-.07,.07]){const M=new E(new Ot(.025,.07,4),s);M.rotation.x=Math.PI,M.position.set(f,.89,.28),i.add(M)}for(const f of[-1,1]){const M=new E(new Ot(.075,.28,5),t);M.position.set(f*.31,1.02,-.02),M.rotation.z=f*-.85,i.add(M);const y=new E(new Tt(.052,6,6),a);y.scale.set(1.2,.8,1),y.position.set(f*.11,1.02,.25),i.add(y);const v=new E(new Rt(.13,.04,.06),e);v.position.set(f*.11,1.08,.26),v.rotation.z=f*.32,i.add(v);const D=Dr({side:f,scale:.48,mat:o,curlOut:.65,sweepBack:.55,rise:.85,tipHook:.45});D.position.set(f*.13,1.18,.05),i.add(D)}const m=new E(new Gt(.2,.05,6,12),s);m.rotation.x=Math.PI/2,m.position.set(.04,1.18,-.04),i.add(m);const _=new E(new Ot(.18,.38,7),t);_.position.set(.1,1.37,-.08),_.rotation.z=-.35,i.add(_);const g=new E(new Tt(.075,6,6),s);return g.position.set(.18,1.54,-.1),i.add(g),rn(i),{root:i,height:1.55}}function Nm(){const i=new ut,t=new j({color:11817737,roughness:.78}),e=new j({color:16777215,emissive:14870768,emissiveIntensity:.15,roughness:.35}),n=new j({color:15680580,emissive:14427686,emissiveIntensity:.7}),s=new j({color:2278750,emissive:1483594,emissiveIntensity:.45});for(const p of[-.22,.22]){const m=new E(new Rt(.26,.45,.34),t);m.position.set(p,.22,0),i.add(m)}const o=new E(new Rt(.86,.92,.4),t);o.position.y=.86,i.add(o);const r=new E(new Gt(.32,.06,6,14),e);r.rotation.x=Math.PI/2,r.position.y=1.32,i.add(r);const a=new E(new lt(.39,.39,.38,14),t);a.rotation.x=Math.PI/2,a.position.y=1.58,i.add(a);for(const p of[-1,1]){const m=new E(new Tt(.065,6,6),n);m.position.set(p*.14,1.62,.21),i.add(m);const _=new E(new Rt(.2,.065,.07),e);_.position.set(p*.14,1.73,.22),_.rotation.z=p*.38,i.add(_)}const c=new E(new Tt(.055,6,6),s);c.position.set(0,1.54,.22),i.add(c);const l=new E(new Gt(.14,.032,5,10,Math.PI),e);l.position.set(0,1.39,.21),i.add(l);const h=new E(new Tt(.09,8,8),n);h.position.set(0,1.02,.22),i.add(h);const u=new E(new Tt(.09,8,8),s);u.position.set(0,.72,.22),i.add(u);for(const p of[-.58,.58]){const m=new E(new Rt(.26,.68,.28),t);m.position.set(p,.95,.08),m.rotation.z=p>0?-.25:.25,i.add(m)}const d=new E(new lt(.08,.08,.95,8),e);return d.position.set(.68,1.05,.34),d.rotation.x=.55,i.add(d),rn(i),{root:i,height:2.05}}function Fm(){const i=new ut,t=new j({color:5195493,emissive:3616931,emissiveIntensity:.65,transparent:!0,opacity:.9,roughness:.35}),e=new j({color:14742270,emissive:8246268,emissiveIntensity:.5,roughness:.25}),n=new j({color:10875900,emissive:3718648,emissiveIntensity:1.5}),s=new j({color:16777215,emissive:2282478,emissiveIntensity:2.8}),o=new E(new Ot(.52,1.48,9),t);o.position.y=.96,i.add(o);const r=new E(new Gt(.5,.055,6,16),n);r.rotation.x=Math.PI/2,r.position.y=.26,i.add(r);const a=new E(new Gt(.32,.06,6,14),n);a.rotation.x=Math.PI/2,a.position.y=1.38,i.add(a);const c=new E(new Tt(.36,10,10),t);c.scale.set(1,1.15,1.1),c.position.set(0,1.68,-.04),i.add(c);const l=new E(new Ot(.24,.44,6),e);l.rotation.x=Math.PI,l.position.set(0,1.62,.16),i.add(l);for(const u of[-1,1]){const d=new E(new Rt(.11,.045,.06),s);d.position.set(u*.1,1.68,.31),d.rotation.z=u*.28,i.add(d)}const h=new E(new Rt(.12,.09,.06),new j({color:988970}));h.position.set(0,1.5,.26),i.add(h);for(let u=0;u<4;u++){const d=u/4*Math.PI*2,p=new E(new Pe(.11,0),n);p.scale.set(.5,1.7,.5),p.position.set(Math.cos(d)*.56,.85,Math.sin(d)*.56),i.add(p)}return rn(i),{root:i,height:2.1,isFloating:!0}}function Om(){const i=new ut,t=new j({color:3883602,emissive:1973028,emissiveIntensity:.25,roughness:.65,metalness:.28,flatShading:!0}),e=new j({color:16753920,emissive:16733440,emissiveIntensity:2.4,roughness:.2});for(const l of[-.36,.36]){const h=new E(new Ee(.3,0),t);h.scale.set(.9,1.35,.9),h.position.set(l,.35,0),i.add(h);const u=new E(new Tt(.12,6,6),e);u.position.set(l,.55,.2),i.add(u)}const n=new E(new Ee(.76,0),t);n.position.y=1.15,n.scale.set(1.18,1.05,.92),i.add(n);const s=new E(new Pe(.36,0),e);s.position.set(0,1.18,.52),i.add(s);for(const l of[-.45,.45]){const h=new E(new Rt(.14,.45,.22),e);h.position.set(l,1.28,.38),h.rotation.z=l>0?-.45:.45,i.add(h)}for(const l of[-.92,.92]){const h=new E(new Ee(.36,0),t);h.position.set(l*.88,1.48,.05),i.add(h);const u=new E(new Ee(.34,0),t);u.position.set(l,.82,.24),i.add(u);const d=new E(new Tt(.14,6,6),e);d.position.set(l,.82,.48),i.add(d)}const o=new E(new Ee(.4,0),t);o.scale.set(1.05,1,1.1),o.position.y=1.98,i.add(o);const r=new E(new Rt(.62,.16,.32),t);r.position.set(0,2.13,.24),i.add(r);const a=new E(new Rt(.5,.16,.34),t);a.position.set(0,1.76,.22),i.add(a);const c=new E(new Rt(.36,.1,.26),e);c.position.set(0,1.86,.27),i.add(c);for(const l of[-.15,.15]){const h=new E(new Rt(.12,.075,.08),e);h.position.set(l,2.02,.36),h.rotation.z=l>0?.2:-.2,i.add(h)}return rn(i),{root:i,height:2.45}}function Bm(){const i=new ut,t=new j({color:3883602,emissive:2757130,emissiveIntensity:.35,roughness:.62,metalness:.28,flatShading:!0}),e=new j({color:16758528,emissive:16729344,emissiveIntensity:2.6,roughness:.2}),n=new E(new Ee(.58,0),t);n.position.y=.72,n.scale.set(1.1,.95,.95),i.add(n);const s=new E(new Pe(.36,0),e);s.position.set(0,.74,.34),i.add(s);for(const r of[-.26,.26]){const a=new E(new Ee(.2,0),t);a.position.set(r,.2,.05),i.add(a)}for(const r of[-.62,.62]){const a=new E(new Ee(.22,0),t);a.position.set(r,.65,.22),i.add(a);const c=new E(new Tt(.11,6,6),e);c.position.set(r,.65,.38),i.add(c)}const o=new E(new Rt(.52,.12,.24),t);o.position.set(0,1.06,.35),i.add(o);for(const r of[-.15,.15]){const a=new E(new Rt(.12,.07,.08),e);a.position.set(r,.96,.44),a.rotation.z=r>0?.25:-.25,i.add(a)}return rn(i),{root:i,height:1.45}}function zm(){const i=new ut,t=new j({color:7031867,roughness:.78}),e=new j({color:4534051,roughness:.82}),n=new j({color:14412542,roughness:.75}),s=new j({color:16498468,emissive:14251782,emissiveIntensity:.7,metalness:.85,roughness:.2}),o=new j({color:15197668,roughness:.42}),r=new j({color:11051678,roughness:.55}),a=new j({color:1841431,roughness:.5}),c=new j({color:16707722,emissive:16096779,emissiveIntensity:2.3}),l=new E(new lt(.38,.56,1.38,9),t);l.position.y=.74,i.add(l);const h=new E(new Ot(.55,.42,9),n);h.position.y=1.34,i.add(h);const u=new ut;u.position.set(0,1.7,.04),i.add(u);const d=new E(new Tt(.3,12,10),t);d.scale.set(.92,.96,1.15),u.add(d);const p=new E(new lt(.13,.22,.44,8),e);p.rotation.x=Math.PI/2+.18,p.position.set(0,-.07,.3),u.add(p);const m=new E(new Tt(.11,8,8),a);m.scale.set(1.15,.78,.8),m.position.set(0,-.08,.51),u.add(m);const _=new E(new Rt(.18,.1,.28),e);_.position.set(0,-.18,.28),u.add(_);const g=new E(new Ot(.11,.34,6),n);g.rotation.x=Math.PI,g.position.set(0,-.34,.32),u.add(g);for(const M of[-1,1]){const y=new E(new Rt(.15,.06,.16),e);y.position.set(M*.15,.11,.24),y.rotation.z=M*.28,u.add(y);const v=new E(new Tt(.055,8,8),c);v.scale.set(1.15,.75,.9),v.position.set(M*.16,.04,.26),u.add(v);const D=new E(new Ot(.08,.32,5),e);D.position.set(M*.34,-.02,-.02),D.rotation.z=M*-2.1,D.rotation.y=M*-.2,u.add(D);const P=Dr({side:M,scale:.85,mat:o,ridgeMat:r,curlOut:.7,sweepBack:.85,rise:.78,tipHook:.28});P.position.set(M*.14,.22,-.02),u.add(P)}const f=new E(new Gt(.4,.065,6,14),s);f.rotation.x=Math.PI/2,f.position.y=1.36,i.add(f);for(let M=0;M<4;M++){const y=M/4*Math.PI*2+Math.PI/4,v=new E(new Tt(.11,8,8),s);v.position.set(Math.cos(y)*.42,1.22,Math.sin(y)*.42),i.add(v)}return rn(i),{root:i,height:2.35}}function km(){const i=new ut,t=new j({color:3878703,emissive:1706763,emissiveIntensity:.35,roughness:.75}),e=new j({color:13358561,roughness:.72}),n=new j({color:12131356,emissive:4524554,emissiveIntensity:.42,roughness:.48}),s=new j({color:8330525,roughness:.55}),o=new j({color:14078929,roughness:.36,metalness:.22}),r=new j({color:5722958,roughness:.6}),a=new j({color:16317180,roughness:.25}),c=new j({color:16007006,emissive:10424889,emissiveIntensity:.45,roughness:.3}),l=new j({color:13358561,metalness:.9,roughness:.22}),h=new j({color:16755200,emissive:16726784,emissiveIntensity:2.6}),u=new j({color:14251782,roughness:.8});for(const C of[-.42,.42]){const O=new E(new lt(.24,.2,.75,8),t);O.position.set(C,.38,0),i.add(O)}const d=new E(new lt(.7,.92,1.65,10),t);d.position.y=1.22,i.add(d);const p=new E(new Rt(1.85,.56,.88),t);p.position.y=1.98,i.add(p);const m=new E(new Gt(.76,.18,8,16),e);m.rotation.x=Math.PI/2,m.position.y=2.18,i.add(m);for(const C of[.65,-.65]){const O=new E(new Gt(.78,.085,6,16),l);O.position.set(0,1.52,.12),O.rotation.y=C*.4,O.rotation.x=.65,i.add(O)}const _=new E(new lt(.5,.38,1.15,8),u);_.position.set(0,1.78,-.72),_.rotation.x=-.2,i.add(_),[15680580,2278750,3718648].forEach((C,O)=>{const B=new E(new Rt(.32,.32,.32),new j({color:C,roughness:.4}));B.position.set((O-1)*.24,2.38,-.78+O%2*.14),B.rotation.y=O*.7,i.add(B)});const f=new ut;f.position.set(0,2.64,.08),i.add(f);const M=new E(new Tt(.42,12,12),n);M.scale.set(.95,1,1.18),f.add(M);const y=new E(new lt(.18,.3,.62,8),n);y.rotation.x=Math.PI/2+.16,y.position.set(0,-.06,.42),f.add(y);const v=new E(new Tt(.15,8,8),new j({color:1579035,roughness:.45}));v.scale.set(1.25,.75,.75),v.position.set(0,-.06,.72),f.add(v);const D=new E(new Rt(.32,.14,.46),s);D.position.set(0,-.28,.36),D.rotation.x=.28,f.add(D);for(const C of[-.12,.12]){const O=new E(new Ot(.04,.15,5),a);O.rotation.x=Math.PI,O.position.set(C,-.18,.56),f.add(O);const B=new E(new Ot(.035,.11,5),a);B.position.set(C*.85,-.23,.52),f.add(B)}const P=new E(new lt(.045,.075,.45,7),c);P.position.set(.04,-.34,.62),P.rotation.x=.62,P.rotation.z=-.18,f.add(P);const A=new E(new Ot(.22,.58,6),e);A.rotation.x=Math.PI,A.position.set(0,-.58,.38),f.add(A);for(const C of[-1,1]){const O=new E(new Rt(.24,.09,.24),s);O.position.set(C*.21,.16,.34),O.rotation.z=C*.34,f.add(O);const B=new E(new Tt(.085,8,8),h);B.scale.set(1.2,.72,.9),B.position.set(C*.21,.06,.37),f.add(B);const Y=new E(new Ot(.12,.48,5),s);Y.position.set(C*.48,0,-.02),Y.rotation.z=C*-2.05,f.add(Y);const W=Dr({side:C,scale:1.48,mat:o,ridgeMat:r,curlOut:.78,sweepBack:.85,rise:.88,tipHook:.45});W.position.set(C*.2,.3,-.04),f.add(W)}const I=new E(new lt(.08,.1,3,8),l);I.position.set(1.08,1.62,.38),I.rotation.x=.2,i.add(I);const S=new E(new Pe(.36,0),h);S.position.set(1.08,3.12,.68),i.add(S);const x=new E(new Tt(.68,10,10),new pe({color:16729344,transparent:!0,opacity:.35,blending:mn,depthWrite:!1}));return x.position.set(1.08,3.12,.68),i.add(x),rn(i),{root:i,height:3.85}}function Hm(){const i=new ut,t=new j({color:3878725,roughness:.65}),e=new j({color:10033947,emissive:4524554,emissiveIntensity:.35,roughness:.5,side:we}),n=new j({color:14870768,roughness:.45}),s=new j({color:16707722,emissive:16096779,emissiveIntensity:2.4}),o=new E(new Tt(.32,10,10),t);o.scale.set(.95,.9,1.35),o.position.y=.55,i.add(o);const r=new E(new Tt(.24,10,10),t);r.position.set(0,.68,.34),i.add(r);const a=new E(new Ot(.11,.22,6),t);a.rotation.x=Math.PI/2,a.position.set(0,.64,.56),i.add(a);for(const d of[-1,1]){const p=new E(new Ot(.08,.34,5),t);p.position.set(d*.16,.96,.3),p.rotation.z=d*-.25,i.add(p);const m=new E(new Tt(.048,6,6),s);m.position.set(d*.1,.72,.54),i.add(m);const _=new E(new Ot(.022,.08,4),n);_.rotation.x=Math.PI,_.position.set(d*.055,.56,.58),i.add(_)}const c=d=>{const p=new ut;p.position.set(d*.22,.64,.06);const m=new E(new lt(.036,.044,.56,6),t);m.rotation.z=d*(Math.PI/2-.28),m.position.set(d*.26,.08,.14),p.add(m);const _=new E(new lt(.018,.034,.62,6),t);_.rotation.z=d*(Math.PI/2+.12),_.rotation.y=d*.28,_.position.set(d*.78,.12,.06),p.add(_);const g=new E(new Ot(.024,.11,5),n);g.position.set(d*.5,.2,.18),g.rotation.x=.5,p.add(g);const f=new E(new Rt(.56,.028,.52),e);f.position.set(d*.3,.02,-.1),p.add(f);const M=new E(new Ot(.42,.64,3),e);return M.rotation.z=d*-Math.PI/2,M.rotation.y=d*.22,M.scale.set(.1,1,1),M.position.set(d*.76,.04,-.06),p.add(M),i.add(p),p},l=c(-1),h=c(1),u=new E(new Ot(.05,.45,5),t);return u.rotation.x=-Math.PI/2-.2,u.position.set(0,.5,-.52),i.add(u),rn(i),{root:i,height:1.35,wingLeft:l,wingRight:h,flapSpeed:12.5,isFlying:!0}}function Gm(){const i=new ut,t=new j({color:2566717,roughness:.55,metalness:.28}),e=new j({color:12248829,emissive:3718648,emissiveIntensity:.5,roughness:.3}),n=new j({color:15235577,emissive:12592851,emissiveIntensity:2.2}),s=new j({color:16639626,roughness:.35}),o=new j({color:16729344,emissive:15680580,emissiveIntensity:2.6}),r=new E(new Ot(.36,1.15,8),t);r.rotation.x=Math.PI/2,r.position.set(0,.58,.05),i.add(r);const a=new E(new Tt(.24,10,10),t);a.position.set(0,.72,.52),i.add(a);const c=new E(new Ot(.09,.36,5),s);c.rotation.x=Math.PI/2+.25,c.position.set(0,.67,.82),i.add(c);for(const m of[-1,1]){const _=new E(new Tt(.05,6,6),o);_.position.set(m*.14,.76,.66),i.add(_)}const l=new E(new Rt(.56,.05,.48),t);l.position.set(0,.56,-.68),i.add(l);const h=new E(new Pe(.18,0),n);h.position.set(0,.22,.1),i.add(h);const u=m=>{const _=new ut;_.position.set(m*.24,.68,.12);const g=new E(new Rt(.75,.06,.52),t);g.position.set(m*.38,0,-.06),_.add(g);const f=new E(new Rt(.55,.075,.12),n);f.position.set(m*.42,.01,.04),_.add(f);const M=new E(new Rt(.52,.05,.36),e);return M.position.set(m*.96,.02,-.1),M.rotation.y=m*-.22,_.add(M),i.add(_),_},d=u(-1),p=u(1);return rn(i),{root:i,height:1.45,wingLeft:d,wingRight:p,flapSpeed:9.2,isFlying:!0}}function Vm(){const i=new ut,t=new j({color:14412542,roughness:.72}),e=new j({color:3718648,emissive:165063,emissiveIntensity:.65,roughness:.15,metalness:.35}),n=new j({color:1976635,roughness:.85}),s=new j({color:16729344,emissive:15680580,emissiveIntensity:2.5}),o=new j({color:4528643,roughness:.9}),r=new E(new Ee(.68,1),t);r.position.y=.62,i.add(r);const a=new E(new Ee(.56,1),t);a.position.y=1.45,i.add(a);for(const p of[-1,1]){const m=new E(new Ot(.16,.62,5),e);m.position.set(p*.56,1.72,-.05),m.rotation.z=p*-.58,i.add(m);const _=new E(new lt(.08,.12,.95,6),o);_.position.set(p*.72,1.38,.22),_.rotation.z=p*.65,_.rotation.x=-.55,i.add(_);const g=new E(new Ot(.11,.34,5),e);g.position.set(p*.96,1.15,.56),g.rotation.x=Math.PI/2,i.add(g)}const c=new E(new Ee(.42,1),t);c.position.y=2.18,i.add(c);for(const p of[-1,1]){const m=new E(new Tt(.07,7,7),s);m.position.set(p*.15,2.26,.36),i.add(m);const _=new E(new Rt(.2,.07,.1),e);_.position.set(p*.15,2.36,.38),_.rotation.z=p*.35,i.add(_)}const l=new E(new Ot(.075,.38,6),new j({color:15357964,roughness:.6}));l.rotation.x=Math.PI/2-.1,l.position.set(0,2.18,.52),i.add(l);const h=new E(new Rt(.38,.16,.14),n);h.position.set(0,2,.36),i.add(h);for(const p of[-.12,0,.12]){const m=new E(new Ot(.032,.11,4),e);m.rotation.x=Math.PI,m.position.set(p,2.04,.42),i.add(m)}const u=new E(new lt(.48,.48,.08,10),n);u.position.set(.04,2.54,0),u.rotation.z=-.16,i.add(u);const d=new E(new lt(.32,.35,.52,10),n);return d.position.set(.08,2.8,0),d.rotation.z=-.16,i.add(d),rn(i),{root:i,height:3.15}}class Qa{constructor(t,e,n){this.typeId=t,this.config=Xi[t],this.waveMultiplier=e,this.scene=n;const s=this.config.isBoss?1:.94+Math.random()*.12,o=this.config.isBoss?1:.93+Math.random()*.14;this.visualScale=this.config.scale*.78*o,this.laneOffset=this.config.isBoss?0:(Math.random()-.5)*1.44,this.currentLateral=new gt(0,0),this.maxHp=Math.round(this.config.hp*e.hp),this.hp=this.maxHp,this.baseSpeed=this.config.speed*e.speed*s,this.armor=this.config.armor,this.reward=Math.round(this.config.reward*e.reward),this.scoreValue=this.config.score,this.workshopDamage=this.config.damage,this.isBoss=!!this.config.isBoss,this.isFlying=!!this.config.isFlying,this.flyHeight=this.config.flyHeight||0,this.slowImmune=!!this.config.slowImmune,this.regenPerSec=this.config.regenPerSec||0,this.splitAtHpRatio=this.config.splitAtHpRatio||0,this.splitType=this.config.splitType||null,this.splitCount=this.config.splitCount||0,this.hasSplit=!1,this.shouldSplit=!1,this.slowFactor=1,this.slowTimer=0,this.burnDps=0,this.burnTimer=0,this.hitFlash=0,this.waypointIndex=1,this.pathProgress=0,this.dead=!1,this.reachedEnd=!1,this.animOffset=Math.random()*Math.PI*2;const r=Kn[0];this.position=new T(r.x,.1,r.z),this.group=new ut,this.group.position.copy(this.position);const a=Xc(t);this.meshRoot=a.root,this.meshRoot.scale.setScalar(this.visualScale),this.isFloating=!!a.isFloating,this.wingLeft=a.wingLeft||null,this.wingRight=a.wingRight||null,this.flapSpeed=a.flapSpeed||10,this.group.add(this.meshRoot),this.groundShadow=null,this.isFlying&&(this.groundShadow=new E(new $n(.32,.56,16),new pe({color:988970,transparent:!0,opacity:.45,side:we,depthWrite:!1})),this.groundShadow.rotation.x=-Math.PI/2,this.groundShadow.position.set(r.x,.14,r.z),this.scene.add(this.groundShadow)),this.hpBarHeight=a.height*this.config.scale*.8+.35,this.buildHealthBar(),this.scene.add(this.group)}getHitPoint(){return new T(this.position.x+this.currentLateral.x,this.isFlying?this.flyHeight+.65:.9,this.position.z+this.currentLateral.y)}buildHealthBar(){const t=this.isBoss?2.4:1.1,e=this.isBoss?.22:.14;this.hpBarWidth=t,this.hpBarGroup=new ut,this.hpBarGroup.position.y=this.hpBarHeight;const n=new E(new Mn(t+.08,e+.06),new pe({color:988970,side:we}));this.hpBarGroup.add(n),this.hpFillMat=new pe({color:this.isBoss?15680580:4906624,side:we}),this.hpFill=new E(new Mn(t,e),this.hpFillMat),this.hpFill.position.z=.01,this.hpBarGroup.add(this.hpFill),this.hpBarGroup.visible=this.isBoss,this.group.add(this.hpBarGroup)}applySlow(t,e){this.slowImmune||((t<this.slowFactor||this.slowTimer<=0)&&(this.slowFactor=Math.min(this.slowFactor,t)),this.slowTimer=Math.max(this.slowTimer,e))}applyBurn(t,e){t<=0||e<=0||(this.burnDps=Math.max(this.burnDps,t),this.burnTimer=Math.max(this.burnTimer,e))}setPathState(t,e,n){this.position.copy(t),this.waypointIndex=e,this.pathProgress=n,this.group.position.copy(this.position)}takeDamage(t,e=0,n=null){if(this.dead||this.reachedEnd)return 0;const s=Math.max(0,this.armor*(1-e)),o=Math.max(1,t*(1-s));return this.hp-=o,this.hitFlash=.14,this.updateHealthBar(),this.splitType&&!this.hasSplit&&this.hp/this.maxHp<=this.splitAtHpRatio?(this.hasSplit=!0,this.shouldSplit=!0,this.dead=!0,n&&n.kills++,o):(this.hp<=0&&(this.hp=0,this.dead=!0,n&&n.kills++),o)}updateHealthBar(){const t=Math.max(0,this.hp/this.maxHp);this.hpBarGroup.visible=this.isBoss||t<.999,this.hpFill.scale.x=Math.max(.001,t),this.hpFill.position.x=-(1-t)*(this.hpBarWidth/2),this.isBoss||(t>.55?this.hpFillMat.color.setHex(4906624):t>.25?this.hpFillMat.color.setHex(16436245):this.hpFillMat.color.setHex(15680580))}update(t,e,n,s){if(this.dead||this.reachedEnd)return;if(this.slowTimer>0&&(this.slowTimer-=t,this.slowTimer<=0&&(this.slowFactor=1)),this.burnTimer>0){if(this.burnTimer-=t,this.takeDamage(this.burnDps*t,.5),this.dead)return;this.burnTimer<=0&&(this.burnDps=0)}this.regenPerSec>0&&this.hp<this.maxHp&&(this.hp=Math.min(this.maxHp,this.hp+this.regenPerSec*t),this.updateHealthBar());let o=1;if(this.typeId!=="acolyte")for(const A of s)A!==this&&!A.dead&&A.config.auraSpeedBoost&&A.position.distanceToSquared(this.position)<16&&(o=Math.max(o,A.config.auraSpeedBoost));const r=this.baseSpeed*this.slowFactor*o,a=Kn[Math.max(0,this.waypointIndex-1)],c=Kn[this.waypointIndex],l=c.x-a.x,h=c.z-a.z,u=Math.hypot(l,h)||1,d=-h/u*this.laneOffset,p=l/u*this.laneOffset;this.currentLateral.x+=(d-this.currentLateral.x)*Math.min(1,t*4.5),this.currentLateral.y+=(p-this.currentLateral.y)*Math.min(1,t*4.5);const m=c.x-this.position.x,_=c.z-this.position.z,g=Math.hypot(m,_),f=r*t;if(g<=f){if(this.position.x=c.x,this.position.z=c.z,this.pathProgress+=g,this.waypointIndex++,this.waypointIndex>=Kn.length){this.reachedEnd=!0;return}}else{this.position.x+=m/g*f,this.position.z+=_/g*f,this.pathProgress+=f;let I=Math.atan2(m,_)-this.meshRoot.rotation.y;for(;I>Math.PI;)I-=Math.PI*2;for(;I<-Math.PI;)I+=Math.PI*2;this.meshRoot.rotation.y+=I*Math.min(1,t*10)}const M=6.5*(r/2.5);let y=.1;if(this.isFlying){const A=Math.sin(e*this.flapSpeed+this.animOffset);y=this.flyHeight+Math.sin(e*2.8+this.animOffset)*.24-A*.06,this.wingLeft&&this.wingRight&&(this.wingLeft.rotation.z=A*.68,this.wingRight.rotation.z=-A*.68),this.meshRoot.rotation.z=Math.sin(e*2.2+this.animOffset)*.12}else this.isFloating?y=.35+Math.sin(e*3.5+this.animOffset)*.16:(y=.1+Math.abs(Math.sin(e*M+this.animOffset))*.14,this.meshRoot.rotation.z=Math.sin(e*M+this.animOffset)*.08);const v=this.position.x+this.currentLateral.x,D=this.position.z+this.currentLateral.y;this.group.position.set(v,y,D),this.groundShadow&&this.groundShadow.position.set(v,.14,D),this.hpBarGroup.visible&&n&&this.hpBarGroup.quaternion.copy(n.quaternion),this.hitFlash>0&&(this.hitFlash=Math.max(0,this.hitFlash-t));const P=this.hitFlash>0?1.07:1;this.meshRoot.scale.setScalar(this.visualScale*P)}destroy(){this.scene.remove(this.group);const t=new Set,e=new Set;this.group.traverse(n=>{n.isMesh&&(n.geometry&&!t.has(n.geometry)&&(n.geometry.dispose(),t.add(n.geometry)),n.material&&(Array.isArray(n.material)?n.material:[n.material]).forEach(o=>{e.has(o)||(o.dispose(),e.add(o))}))}),this.groundShadow&&(this.scene.remove(this.groundShadow),this.groundShadow.geometry.dispose(),this.groundShadow.material.dispose())}}const bo=[{title:"Naughty Imps Approach!",groups:[{type:"imp",count:9,interval:.95}]},{title:"Gingerbread Reinforcements",groups:[{type:"imp",count:8,interval:.8},{type:"gingerbread",count:4,interval:1.4,delay:1.5}]},{title:"Wings Over the Pines! (Flying)",groups:[{type:"gingerbread",count:4,interval:1.2},{type:"snowBat",count:7,interval:.75,delay:1},{type:"wraith",count:5,interval:.85,delay:1}]},{title:"Heavy Coal Golems & Bats",groups:[{type:"imp",count:9,interval:.6},{type:"coalGolem",count:4,interval:1.9,delay:1.2},{type:"snowBat",count:6,interval:.7,delay:1}]},{title:"KRAMPUS VANGUARD!",isBossWave:!0,groups:[{type:"imp",count:8,interval:.55},{type:"acolyte",count:3,interval:1.3,delay:1.2},{type:"evilSnowman",count:2,interval:1.8,delay:1},{type:"krampus",count:1,interval:2,delay:2},{type:"snowBat",count:6,interval:.65,delay:1.2}]},{title:"Blighted Ravens & Bells",groups:[{type:"acolyte",count:5,interval:1.1},{type:"krampusCrow",count:6,interval:.9,delay:.8},{type:"gingerbread",count:8,interval:.85,delay:.8}]},{title:"Abominable Blizzard Stampede",groups:[{type:"coalGolem",count:6,interval:1.45},{type:"evilSnowman",count:4,interval:1.5,delay:1},{type:"snowBat",count:10,interval:.5,delay:.8}]},{title:"Sky & Shadow Legion",groups:[{type:"acolyte",count:7,interval:.9},{type:"krampusCrow",count:8,interval:.75,delay:.8},{type:"coalGolem",count:5,interval:1.35,delay:.8},{type:"evilSnowman",count:4,interval:1.4,delay:.8}]},{title:"Dark Skies Over North Pole",groups:[{type:"snowBat",count:14,interval:.4},{type:"krampusCrow",count:8,interval:.7,delay:.8},{type:"evilSnowman",count:6,interval:1.2,delay:1},{type:"coalGolem",count:6,interval:1.15,delay:.8}]},{title:"GRAND SIEGE OF KRAMPUS!",isBossWave:!0,groups:[{type:"coalGolem",count:5,interval:1.1},{type:"evilSnowman",count:5,interval:1.2,delay:.8},{type:"krampusCrow",count:8,interval:.65,delay:.8},{type:"acolyte",count:6,interval:.8,delay:.8},{type:"krampus",count:2,interval:5.5,delay:1.8},{type:"snowBat",count:12,interval:.45,delay:1}]}];class Wm{constructor(){this.waveNumber=0,this.active=!1,this.spawnQueue=[],this.spawnTimer=0,this.endlessMode=!1}getWaveDefinition(t){if(t<=bo.length)return bo[t-1];const e=t-bo.length,n=t%5===0,s=[];return s.push({type:"imp",count:14+e*2,interval:Math.max(.22,.45-e*.015)}),s.push({type:"wraith",count:8+Math.floor(e*1.4),interval:Math.max(.32,.58-e*.015),delay:.8}),s.push({type:"snowBat",count:10+Math.floor(e*1.5),interval:Math.max(.28,.5-e*.015),delay:.6}),s.push({type:"krampusCrow",count:5+Math.floor(e*1),interval:Math.max(.45,.8-e*.015),delay:.8}),s.push({type:"evilSnowman",count:4+Math.floor(e*.9),interval:Math.max(.8,1.35-e*.02),delay:.8}),s.push({type:"coalGolem",count:6+Math.floor(e*1.1),interval:Math.max(.75,1.25-e*.02),delay:.8}),s.push({type:"acolyte",count:6+Math.floor(e*1.1),interval:Math.max(.5,.85-e*.015),delay:.8}),n&&s.push({type:"krampus",count:1+Math.floor(t/5),interval:4.5,delay:1.5}),{title:n?`ENDLESS KRAMPUS LORD (Wave ${t})!`:`Endless Winter Horde #${e}`,isBossWave:n,groups:s}}getWaveMultipliers(t){if(t<=1)return{hp:1,speed:1,reward:1};if(t<=10)return{hp:1+(t-1)*.14,speed:1+(t-1)*.018,reward:1+(t-1)*.04};const e=t-10;return{hp:2.26*Math.pow(1.16,e),speed:Math.min(1.55,1.16+e*.02),reward:1.36+e*.06}}getNextWavePreview(){const t=this.getWaveDefinition(this.waveNumber+1),e={};for(const n of t.groups)e[n.type]=(e[n.type]||0)+n.count;return{waveNum:this.waveNumber+1,title:t.title,isBossWave:!!t.isBossWave,entries:Object.entries(e).map(([n,s])=>({type:n,count:s,name:Xi[n].name,icon:Xi[n].icon}))}}startNextWave(){this.waveNumber++;const t=this.getWaveDefinition(this.waveNumber);this.spawnQueue=[];for(const e of t.groups){e.delay&&this.spawnQueue.push({wait:e.delay});for(let n=0;n<e.count;n++)this.spawnQueue.push({type:e.type,interval:e.interval})}return this.spawnTimer=.25,this.waveElapsed=0,this.burstRemaining=0,this.active=!0,{waveNumber:this.waveNumber,title:t.title,isBossWave:!!t.isBossWave,multipliers:this.getWaveMultipliers(this.waveNumber)}}update(t,e){if(!(!this.active||this.spawnQueue.length===0))for(this.waveElapsed+=t,this.spawnTimer-=t;this.spawnTimer<=0&&this.spawnQueue.length>0;){const n=this.spawnQueue.shift();n.wait?this.spawnTimer+=n.wait*(.75+Math.random()*.5):(e(n.type,this.getWaveMultipliers(this.waveNumber)),this.spawnTimer+=this.computeWildInterval(n.interval,n.type))}}computeWildInterval(t,e){if(e==="krampus")return t*(.85+Math.random()*.35);const n=.72+.56*(.5+.5*Math.sin(this.waveElapsed*.85));if(this.burstRemaining>0)return this.burstRemaining--,Math.max(.08,t*(.16+Math.random()*.24));const s=Math.random();return s<.26?(this.burstRemaining=1+Math.floor(Math.random()*3),Math.max(.08,t*(.18+Math.random()*.22))):s<.44?t*(1.55+Math.random()*.95)*n:Math.max(.12,t*(.55+Math.random()*.85)*n)}isSpawningDone(){return this.spawnQueue.length===0}reset(){this.waveNumber=0,this.active=!1,this.spawnQueue=[],this.spawnTimer=0,this.endlessMode=!1}}const Xm=new T(0,1,0),tc=[{coreColor:16776171,glowColor:16436245,coreRadius:.055,glowRadius:.14,jitter:.36,forks:0,duration:.24},{coreColor:15792639,glowColor:3718648,coreRadius:.088,glowRadius:.23,jitter:.48,forks:1,duration:.28},{coreColor:16777215,glowColor:12616956,coreRadius:.125,glowRadius:.33,jitter:.62,forks:2,duration:.33}];class qc{constructor(t){this.scene=t,this.projectiles=[],this.particles=[],this.boltGroups=[],this.rings=[],this.flashes=[],this.groundDecals=[],this.maxGroundDecals=34,this.maxParticles=240,this.maxProjectiles=90,this.maxFlashes=32,this.maxRings=28,this.maxBoltGroups=24,this.geos={sphere:new Tt(1,8,8),sphereLow:new Tt(1,5,5),dodeca:new Ee(1,0),octa:new Pe(1,0),boltCyl:new lt(1,1,1,6,1,!0),boltCap:new lt(.06,.06,.72,6),ring:new $n(.25,.48,24),circle:new Je(1,12),decalRing:new $n(.74,1,10),emberRing:new $n(.24,.56,12),craterTorus:new Gt(.86,.14,6,12),cone:new Ot(.11,.34,5),plane:new Mn(1,.08)},this.geos.ring.rotateX(-Math.PI/2),this.geos.circle.rotateX(-Math.PI/2),this.geos.decalRing.rotateX(-Math.PI/2),this.geos.emberRing.rotateX(-Math.PI/2),this.geos.craterTorus.rotateX(Math.PI/2),this.geos.plane.rotateX(-Math.PI/2),this.projMats={snowball:new j({color:16317180,emissive:3718648,emissiveIntensity:.45}),candycane:new j({color:16478597,emissive:14753096,emissiveIntensity:.9}),nutcracker:new j({color:2565930,emissive:16733440,emissiveIntensity:2.2})}}spawnProjectile({startPos:t,target:e,tower:n,speed:s=18,arcHeight:o=0,style:r="snowball",onImpact:a}){if(this.projectiles.length>=this.maxProjectiles){const d=this.projectiles.shift();this.scene.remove(d.mesh)}let c;r==="snowball"?(c=new E(this.geos.sphere,this.projMats.snowball),c.scale.setScalar(.27+n.tierIndex*.06)):r==="candycane"?(c=new E(this.geos.boltCap,this.projMats.candycane),c.rotation.x=Math.PI/2):(c=new E(this.geos.dodeca,this.projMats.nutcracker),c.scale.setScalar(.28+n.tierIndex*.05)),c.position.copy(t),this.scene.add(c);const l=e.getHitPoint?e.getHitPoint():e.position.clone().add(new T(0,.9,0)),u=Math.max(.5,t.distanceTo(l))/s;this.projectiles.push({mesh:c,startPos:t.clone(),target:e,lastTargetPos:l,elapsed:0,duration:u,arcHeight:o,style:r,tierIndex:n.tierIndex,trailTimer:0,onImpact:a})}spawnCannonFiringFX(t,e,n="nutcracker",s=0){const o=e.clone().normalize();if(n==="nutcracker"){this.spawnMuzzleFlash(t,16755200,.58+s*.16),this.spawnMuzzleFlash(t.clone().addScaledVector(o,.32),16729344,.38+s*.1),this.spawnDirectionalSparks(t,o,16743168,7+s*2,6.5,.45);for(let a=0;a<4+s;a++){const c=t.clone().addScaledVector(o,.2+Math.random()*.5);this.spawnSmokePuff(c,4674921,.24+Math.random()*.14,o,1.8)}const r=new T(t.x+o.x*1.1,0,t.z+o.z*1.1);this.spawnGroundDecal(r,"soot",.85+s*.15,5)}else if(n==="snowball"){this.spawnMuzzleFlash(t,12248829,.48+s*.14);for(let r=0;r<4+s;r++){const a=t.clone().addScaledVector(o,.15+Math.random()*.4);this.spawnSmokePuff(a,14742270,.22+Math.random()*.12,o,2.2)}this.spawnDirectionalSparks(t,o,8246268,6+s*2,5.5,.4)}else n==="candycane"&&(this.spawnMuzzleFlash(t,16478597,.28+s*.06),this.spawnDirectionalSparks(t,o,16707722,4+s,5,.28))}spawnMuzzleFlash(t,e=16347926,n=.55){if(this.flashes.length>=this.maxFlashes){const r=this.flashes.shift();this.scene.remove(r.mesh),r.mat.dispose()}const s=new pe({color:e,transparent:!0,opacity:.95,blending:mn,depthWrite:!1}),o=new E(this.geos.sphere,s);o.scale.setScalar(n),o.position.copy(t),this.scene.add(o),this.flashes.push({mesh:o,mat:s,baseSize:n,life:.15,maxLife:.15,expandRate:1.1})}_pushParticle(t){if(this.particles.length>=this.maxParticles){const e=this.particles.shift();this.scene.remove(e.mesh),e.mesh.material.dispose()}this.particles.push(t)}spawnSmokePuff(t,e=6583435,n=.25,s=null,o=1){const r=new pe({color:e,transparent:!0,opacity:.52,depthWrite:!1}),a=new E(this.geos.dodeca,r);a.scale.setScalar(n),a.position.copy(t),this.scene.add(a);const c=new T((Math.random()-.5)*1.1,1.1+Math.random()*1.2,(Math.random()-.5)*1.1);s&&c.addScaledVector(s,o*(.5+Math.random()*.7)),this._pushParticle({mesh:a,vel:c,baseScale:n,gravity:-.6,growRate:1.7,life:.6+Math.random()*.3,maxLife:.9,baseOpacity:.5})}spawnDirectionalSparks(t,e,n,s,o,r=.45){for(let a=0;a<s;a++){const c=new pe({color:n,transparent:!0,opacity:1,blending:mn,depthWrite:!1}),l=new E(this.geos.octa,c);l.scale.setScalar(.085),l.position.copy(t),this.scene.add(l);const h=e.clone().add(new T((Math.random()-.5)*r*2,(Math.random()-.3)*r*2,(Math.random()-.5)*r*2)).normalize().multiplyScalar(o*(.6+Math.random()*.7));this._pushParticle({mesh:l,vel:h,baseScale:.085,gravity:8.5,growRate:0,life:.28+Math.random()*.2,maxLife:.48,baseOpacity:1})}}spawnSnowballImpact(t,e,n=0){this.spawnMuzzleFlash(t,14742270,.65+n*.2),this.spawnShockwave(t,e,8246268),n>=1&&this.spawnShockwave(t,e*.65,16777215);for(let s=0;s<4+n*2;s++){const o=new T((Math.random()-.5)*.8,.2,(Math.random()-.5)*.8);this.spawnSmokePuff(t.clone().add(o),15857145,.28+n*.05,null,0)}this.spawnDebrisBurst(t,8246268,6+n*3,5.2,!0),this.spawnBurst(t,16777215,6+n*2,4.4),this.spawnGroundDecal(t,"frost",Math.min(2.6,e*.78),10+n*2)}spawnNutcrackerImpact(t,e,n=0){this.spawnMuzzleFlash(t,16775149,.72+n*.24),this.spawnMuzzleFlash(t,16733440,1.05+n*.3),this.spawnShockwave(t,Math.max(1.6,e*1.15),16486972),this.spawnShockwave(t,Math.max(1,e*.7),16707722);for(let s=0;s<5+n*2;s++){const o=new T((Math.random()-.5)*.7,.25,(Math.random()-.5)*.7);this.spawnSmokePuff(t.clone().add(o),3359061,.32+n*.07,null,0)}this.spawnDebrisBurst(t,16739072,8+n*3,6.2,!0),this.spawnBurst(t,16707722,6+n*2,5.4),this.spawnGroundDecal(t,"crater",Math.max(1.25,e*.72),12+n*2)}spawnCandyImpact(t,e=!1){this.spawnBurst(t,e?16707722:16478597,e?9:4,e?4.8:3.4),this.spawnDebrisBurst(t,16777215,e?5:2,4,!1),e&&(this.spawnMuzzleFlash(t,16707722,.45),this.spawnShockwave(t,1.4,16707722))}spawnFrostGlobePulse(t,e,n=0){this.spawnShockwave(t,e,10875900),n>=1&&this.spawnShockwave(t,e*.65,3718648);for(let s=0;s<5+n*2;s++){const o=Math.random()*Math.PI*2,r=.8+Math.random()*(e*.55),a=new T(t.x+Math.cos(o)*r,.3,t.z+Math.sin(o)*r);this.spawnSmokePuff(a,12248829,.2,null,0)}this.spawnGroundDecal(t,"frostGlaze",Math.min(e*.52,3.2),6)}spawnDebrisBurst(t,e,n,s,o=!1){for(let r=0;r<n;r++){const a=new j({color:e,emissive:o?e:0,emissiveIntensity:o?1.4:0,roughness:.4,transparent:!0,opacity:1}),c=new E(this.geos.dodeca,a),l=.1+Math.random()*.06;c.scale.setScalar(l),c.position.copy(t),this.scene.add(c);const h=Math.random()*Math.PI*2,u=(.35+Math.random()*.85)*s,d=2.6+Math.random()*3.8;this._pushParticle({mesh:c,vel:new T(Math.cos(h)*u,d,Math.sin(h)*u),baseScale:l,gravity:13.5,bounceGround:!0,spin:new T(Math.random()*8,Math.random()*8,Math.random()*8),growRate:0,life:.6+Math.random()*.3,maxLife:.9,baseOpacity:1})}}spawnGroundDecal(t,e,n=1.4,s=11,o=null){if(this.groundDecals.length>=this.maxGroundDecals){const u=this.groundDecals.shift();this.disposeDecal(u)}const r=new ut,a=.135+this.groundDecals.length%7*.003;r.position.set(t.x,a,t.z),r.rotation.y=Math.random()*Math.PI*2;const c=[];let l=null;const h=u=>{const d=new j({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,...u});return c.push(d),d};if(e==="crater"){const u=h({color:4674921,roughness:.95,opacity:.85}),d=new E(this.geos.craterTorus,u);d.scale.set(n,n*.35,n),r.add(d);const p=h({color:988970,roughness:1,opacity:.92}),m=new E(this.geos.circle,p);m.scale.setScalar(n*.82),r.add(m),l=h({color:16739072,emissive:16729344,emissiveIntensity:2.2,roughness:.4,opacity:.9});const _=new E(this.geos.emberRing,l);_.scale.setScalar(n),_.position.y=.01,r.add(_)}else if(e==="frost"||e==="frostGlaze"){const u=h({color:12248829,emissive:165063,emissiveIntensity:.42,roughness:.12,metalness:.35,opacity:e==="frostGlaze"?.45:.72}),d=new E(this.geos.circle,u);d.scale.setScalar(n),r.add(d);const p=h({color:14742270,emissive:3718648,emissiveIntensity:.65,roughness:.2,opacity:e==="frostGlaze"?.55:.85}),m=new E(this.geos.decalRing,p);if(m.scale.setScalar(n*1.02),m.position.y=.008,r.add(m),e==="frost")for(let _=0;_<4;_++){const g=_/4*Math.PI*2+Math.random()*.5,f=new E(this.geos.cone,p);f.position.set(Math.cos(g)*n*.65,.12,Math.sin(g)*n*.65),f.rotation.z=(Math.random()-.5)*.5,f.rotation.x=(Math.random()-.5)*.5,r.add(f)}}else if(e==="electric"){const u=h({color:1976635,roughness:.95,opacity:.82}),d=new E(this.geos.circle,u);d.scale.setScalar(n*.85),r.add(d);const p=o||3718648;l=h({color:p,emissive:p,emissiveIntensity:2.2,opacity:.92});for(let m=0;m<4;m++){const _=new E(this.geos.plane,l);_.scale.set(n*1.75,1,1),_.rotation.y=m/4*Math.PI,_.position.y=.01,r.add(_)}}else if(e==="soot"){const u=h({color:1976635,roughness:1,opacity:.45}),d=new E(this.geos.circle,u);d.scale.setScalar(n),r.add(d)}this.scene.add(r),this.groundDecals.push({group:r,mats:c,emberMat:l,type:e,life:s,maxLife:s,smokeTimer:.35,pos:t.clone()})}disposeDecal(t){this.scene.remove(t.group),t.mats.forEach(e=>e.dispose())}_addBoltSegment(t,e,n,s,o){const r=new T().subVectors(n,e),a=r.length();if(a<.01)return;const c=new E(this.geos.boltCyl,o);c.scale.set(s,a,s),c.position.copy(e).add(n).multiplyScalar(.5),c.quaternion.setFromUnitVectors(Xm,r.normalize()),t.add(c)}spawnLightningChain(t,e=0){if(this.boltGroups.length>=this.maxBoltGroups){const c=this.boltGroups.shift();this.scene.remove(c.group),c.coreMat.dispose(),c.glowMat.dispose()}const n=tc[Math.min(e,tc.length-1)],s=new ut,o=new pe({color:n.coreColor,transparent:!0,opacity:1,blending:mn,depthWrite:!1}),r=new pe({color:n.glowColor,transparent:!0,opacity:.72,blending:mn,depthWrite:!1});t.length>0&&this.spawnMuzzleFlash(t[0],n.glowColor,.55+e*.2);const a=n.glowRadius*1.45;t.forEach((c,l)=>{const h=new E(this.geos.sphereLow,l===0?o:r);if(h.position.copy(c),h.scale.setScalar(l===0?a*1.4:a),s.add(h),l>0&&l<=3){const u=new T(c.x,.14,c.z),d=new T(c.x+(Math.random()-.5)*.35,c.y*.5,c.z+(Math.random()-.5)*.35);this._addBoltSegment(s,c,d,n.coreRadius*.65,o),this._addBoltSegment(s,d,u,n.coreRadius*.55,o),this._addBoltSegment(s,c,d,n.glowRadius*.7,r),this._addBoltSegment(s,d,u,n.glowRadius*.65,r),this.spawnGroundDecal(u,"electric",.8+e*.2,6.5,n.glowColor)}});for(let c=0;c<t.length-1;c++){const l=t[c],h=t[c+1],u=5,d=[];for(let p=0;p<=u;p++){const m=p/u,_=new T().lerpVectors(l,h,m);p>0&&p<u&&(_.x+=(Math.random()-.5)*n.jitter,_.y+=(Math.random()-.5)*n.jitter*.8,_.z+=(Math.random()-.5)*n.jitter),d.push(_)}for(let p=0;p<u;p++)if(this._addBoltSegment(s,d[p],d[p+1],n.coreRadius,o),this._addBoltSegment(s,d[p],d[p+1],n.glowRadius,r),n.forks>0&&p>0&&p<u-1&&Math.random()<.55)for(let m=0;m<n.forks;m++){const _=d[p].clone().add(new T((Math.random()-.5)*1.4,(Math.random()-.4)*1.1,(Math.random()-.5)*1.4));this._addBoltSegment(s,d[p],_,n.coreRadius*.45,o),this._addBoltSegment(s,d[p],_,n.glowRadius*.55,r)}}this.scene.add(s),this.boltGroups.push({group:s,coreMat:o,glowMat:r,life:n.duration,maxLife:n.duration})}spawnShockwave(t,e,n=8246268){if(this.rings.length>=this.maxRings){const r=this.rings.shift();this.scene.remove(r.mesh),r.mat.dispose()}const s=new pe({color:n,transparent:!0,opacity:.78,side:we,depthWrite:!1}),o=new E(this.geos.ring,s);o.position.set(t.x,.22,t.z),this.scene.add(o),this.rings.push({mesh:o,mat:s,life:.42,maxLife:.42,maxRadius:e})}spawnBurst(t,e=16777215,n=10,s=4.2){for(let o=0;o<n;o++){const r=new pe({color:e,transparent:!0,opacity:1}),a=new E(this.geos.sphereLow,r);a.scale.setScalar(.11),a.position.copy(t),this.scene.add(a);const c=Math.random()*Math.PI*2,l=1.6+Math.random()*2.8,h=(.4+Math.random()*.8)*s;this._pushParticle({mesh:a,vel:new T(Math.cos(c)*h,l,Math.sin(c)*h),baseScale:.11,gravity:9.8,growRate:0,life:.4+Math.random()*.22,maxLife:.62,baseOpacity:1})}}update(t){for(let e=this.projectiles.length-1;e>=0;e--){const n=this.projectiles[e];n.elapsed+=t;const s=Math.min(1,n.elapsed/n.duration);n.target&&!n.target.dead&&!n.target.reachedEnd&&n.lastTargetPos.copy(n.target.getHitPoint?n.target.getHitPoint():n.target.position.clone().add(new T(0,.9,0)));const o=n.mesh.position.clone();n.mesh.position.lerpVectors(n.startPos,n.lastTargetPos,s),n.arcHeight>0&&(n.mesh.position.y+=Math.sin(s*Math.PI)*n.arcHeight),n.trailTimer-=t,n.trailTimer<=0&&this.particles.length<this.maxParticles*.85&&(n.style==="nutcracker"?(n.trailTimer=.045,this.spawnSmokePuff(n.mesh.position,4674921,.16,null,0),this.spawnBurst(n.mesh.position,16743168,1,1.2)):n.style==="snowball"?(n.trailTimer=.055,this.spawnSmokePuff(n.mesh.position,14742270,.15,null,0)):n.style==="candycane"&&(n.trailTimer=.045,this.spawnBurst(n.mesh.position,16478597,1,.6))),n.style==="candycane"?(n.mesh.lookAt(n.lastTargetPos),n.mesh.rotateX(Math.PI/2)):(n.mesh.rotation.x+=t*7,n.mesh.rotation.z+=t*5),s>=1&&(this.scene.remove(n.mesh),this.projectiles.splice(e,1),n.onImpact&&n.onImpact(n.lastTargetPos,o))}for(let e=this.boltGroups.length-1;e>=0;e--){const n=this.boltGroups[e];if(n.life-=t,n.life<=0)this.scene.remove(n.group),n.coreMat.dispose(),n.glowMat.dispose(),this.boltGroups.splice(e,1);else{const s=n.life/n.maxLife;n.coreMat.opacity=Math.min(1,s*1.4),n.glowMat.opacity=s*.78}}for(let e=this.flashes.length-1;e>=0;e--){const n=this.flashes[e];if(n.life-=t,n.life<=0)this.scene.remove(n.mesh),n.mat.dispose(),this.flashes.splice(e,1);else{const s=n.life/n.maxLife;n.mat.opacity=s,n.mesh.scale.setScalar(n.baseSize*(1+(1-s)*(n.expandRate||.8)))}}for(let e=this.rings.length-1;e>=0;e--){const n=this.rings[e];if(n.life-=t,n.life<=0)this.scene.remove(n.mesh),n.mat.dispose(),this.rings.splice(e,1);else{const s=1-n.life/n.maxLife,o=1+s*n.maxRadius*2.1;n.mesh.scale.set(o,1,o),n.mat.opacity=(1-s)*.72}}for(let e=this.particles.length-1;e>=0;e--){const n=this.particles[e];if(n.life-=t,n.life<=0)this.scene.remove(n.mesh),n.mesh.material.dispose(),this.particles.splice(e,1);else{n.vel.y-=(n.gravity??9.8)*t,n.mesh.position.addScaledVector(n.vel,t),n.bounceGround&&n.mesh.position.y<.16&&(n.mesh.position.y=.16,n.vel.y=Math.abs(n.vel.y)*.38,n.vel.x*=.65,n.vel.z*=.65),n.spin&&(n.mesh.rotation.x+=n.spin.x*t,n.mesh.rotation.y+=n.spin.y*t,n.mesh.rotation.z+=n.spin.z*t);const s=Math.max(0,n.life/n.maxLife);n.mesh.material.opacity=s*(n.baseOpacity??1);const o=n.baseScale||.12;n.growRate>0?n.mesh.scale.setScalar(o*(1+(1-s)*n.growRate)):n.mesh.scale.setScalar(o*Math.max(.2,s))}}for(let e=this.groundDecals.length-1;e>=0;e--){const n=this.groundDecals[e];if(n.life-=t,n.life<=0){this.disposeDecal(n),this.groundDecals.splice(e,1);continue}const s=n.life/n.maxLife;if(n.emberMat&&(n.emberMat.emissiveIntensity=Math.max(0,2.2*Math.pow(s,1.8))),n.type==="crater"&&s>.55&&this.particles.length<this.maxParticles*.7&&(n.smokeTimer-=t,n.smokeTimer<=0&&(n.smokeTimer=.65+Math.random()*.5,this.spawnSmokePuff(new T(n.pos.x+(Math.random()-.5)*.6,.2,n.pos.z+(Math.random()-.5)*.6),6583435,.18,null,0))),s<.25){const o=s/.25;n.mats.forEach(r=>{r.opacity=Math.min(r.opacity,o*.85)})}}}clear(){this.projectiles.forEach(t=>this.scene.remove(t.mesh)),this.boltGroups.forEach(t=>{this.scene.remove(t.group),t.coreMat.dispose(),t.glowMat.dispose()}),this.flashes.forEach(t=>{this.scene.remove(t.mesh),t.mat.dispose()}),this.rings.forEach(t=>{this.scene.remove(t.mesh),t.mat.dispose()}),this.particles.forEach(t=>{this.scene.remove(t.mesh),t.mesh.material.dispose()}),this.groundDecals.forEach(t=>this.disposeDecal(t)),this.projectiles=[],this.boltGroups=[],this.flashes=[],this.rings=[],this.particles=[],this.groundDecals=[]}}class qm{constructor(){this.ctx=null,this.muted=!1,this.noiseBuffer=null,this.gritCurve=null,this.ambienceStarted=!1,this.ambienceMaster=null,this.musicTimer=null,this.musicStep=0,this.bossMode=!1}init(){if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;t&&(this.ctx=new t,this.buildBuffers())}this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume()}buildBuffers(){const t=this.ctx.sampleRate,e=t*2;this.noiseBuffer=this.ctx.createBuffer(1,e,t);const n=this.noiseBuffer.getChannelData(0);for(let o=0;o<e;o++)n[o]=Math.random()*2-1;const s=256;this.gritCurve=new Float32Array(s);for(let o=0;o<s;o++){const r=o*2/s-1;this.gritCurve[o]=Math.tanh(r*3.2)}}toggleMute(){return this.muted=!this.muted,this.ambienceMaster&&this.ctx&&this.ambienceMaster.gain.setTargetAtTime(this.muted?1e-4:1,this.ctx.currentTime,.08),this.muted}setBossMode(t){this.bossMode=!!t}startAmbience(){if(this.ambienceStarted||(this.init(),!this.ctx||!this.noiseBuffer))return;this.ambienceStarted=!0;const t=this.ctx.currentTime;this.ambienceMaster=this.ctx.createGain(),this.ambienceMaster.gain.setValueAtTime((this.muted,1e-4),t),this.muted||this.ambienceMaster.gain.linearRampToValueAtTime(1,t+2.2),this.ambienceMaster.connect(this.ctx.destination);const e=this.ctx.createBufferSource();e.buffer=this.noiseBuffer,e.loop=!0;const n=this.ctx.createBiquadFilter();n.type="bandpass",n.frequency.setValueAtTime(340,t),n.Q.setValueAtTime(2.6,t);const s=this.ctx.createOscillator();s.type="sine",s.frequency.setValueAtTime(.09,t);const o=this.ctx.createGain();o.gain.setValueAtTime(170,t),s.connect(o),o.connect(n.frequency);const r=this.ctx.createGain();r.gain.setValueAtTime(.032,t),e.connect(n),n.connect(r),r.connect(this.ambienceMaster),e.start(t),s.start(t);const a=this.ctx.createBufferSource();a.buffer=this.noiseBuffer,a.loop=!0;const c=this.ctx.createBiquadFilter();c.type="lowpass",c.frequency.setValueAtTime(115,t);const l=this.ctx.createGain();l.gain.setValueAtTime(.045,t),a.connect(c),c.connect(l),l.connect(this.ambienceMaster),a.start(t),this.musicStep=0,this.musicTimer=setInterval(()=>this.tickMusic(),345)}tickMusic(){if(this.muted||!this.ctx||!this.ambienceMaster||this.ctx.state!=="running")return;const t=this.musicStep%32,e=Math.floor(t/8),n=t%8;if(n===0){const r=[146.83,116.54,130.81,110],a=[[146.83,220,293.66],[116.54,174.61,233.08],[130.81,196,261.63],[110,164.81,220]];this.playBellNote(r[e]*2,2.5,.022,!0),a[e].forEach(c=>this.playPadNote(c,2.7,.011))}const o=[587.33,523.25,587.33,440,587.33,523.25,587.33,440,587.33,523.25,466.16,440,587.33,523.25,466.16,0,523.25,466.16,523.25,392,523.25,466.16,523.25,392,440,392,349.23,329.63,440,0,523.25,0][t];if(o>0){const r=n===0||n===4?1.15:.85;this.playBellNote(o,1.9,.024*r,!1)}n===4&&this.playSleighShimmer(.014),this.bossMode&&(n===0||n===3||n===6)&&this.playBossPulse(n===0?.065:.038),this.musicStep++}playPadNote(t,e,n){const s=this.ctx.currentTime,o=this.ctx.createOscillator();o.type="triangle",o.frequency.setValueAtTime(t,s);const r=this.ctx.createBiquadFilter();r.type="lowpass",r.frequency.setValueAtTime(380,s);const a=this.ctx.createGain();a.gain.setValueAtTime(1e-4,s),a.gain.linearRampToValueAtTime(n,s+.65),a.gain.exponentialRampToValueAtTime(6e-4,s+e),o.connect(r),r.connect(a),a.connect(this.ambienceMaster),o.start(s),o.stop(s+e+.05)}playBellNote(t,e,n,s=!1){const o=this.ctx.currentTime,r=s?[[.5,.45,1],[1,1,.95],[1.183,.32,.65],[1.506,.28,.55],[2,.4,.45],[2.756,.16,.22]]:[[1,1,1],[2,.52,.62],[2.756,.26,.34],[3,.18,.25],[4.07,.12,.14]];for(const[a,c,l]of r){const h=this.ctx.createOscillator();h.type="sine",h.frequency.setValueAtTime(t*a,o);const u=this.ctx.createGain(),d=n*c,p=e*l;u.gain.setValueAtTime(1e-4,o),u.gain.linearRampToValueAtTime(d,o+.005),u.gain.exponentialRampToValueAtTime(4e-4,o+p),h.connect(u),u.connect(this.ambienceMaster),h.start(o),h.stop(o+p+.03)}if(this.noiseBuffer){const a=this.ctx.createBufferSource();a.buffer=this.noiseBuffer;const c=this.ctx.createBiquadFilter();c.type="bandpass",c.frequency.setValueAtTime(Math.min(7200,t*5.2),o),c.Q.setValueAtTime(4.5,o);const l=this.ctx.createGain();l.gain.setValueAtTime(1e-4,o),l.gain.linearRampToValueAtTime(n*.55,o+.002),l.gain.exponentialRampToValueAtTime(4e-4,o+.035),a.connect(c),c.connect(l),l.connect(this.ambienceMaster),a.start(o,Math.random()*1.5,.045)}}playSleighShimmer(t){if(!this.noiseBuffer)return;const e=this.ctx.currentTime,n=this.ctx.createBufferSource();n.buffer=this.noiseBuffer;const s=this.ctx.createBiquadFilter();s.type="bandpass",s.frequency.setValueAtTime(6400,e),s.Q.setValueAtTime(3.2,e);const o=this.ctx.createGain();o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(t,e+.02),o.gain.exponentialRampToValueAtTime(4e-4,e+.24),n.connect(s),s.connect(o),o.connect(this.ambienceMaster),n.start(e,Math.random()*1.2,.26)}playBossPulse(t){const e=this.ctx.currentTime,n=this.ctx.createOscillator();n.type="sine",n.frequency.setValueAtTime(78,e),n.frequency.exponentialRampToValueAtTime(34,e+.22);const s=this.ctx.createGain();s.gain.setValueAtTime(1e-4,e),s.gain.linearRampToValueAtTime(t,e+.01),s.gain.exponentialRampToValueAtTime(6e-4,e+.24),n.connect(s),s.connect(this.ambienceMaster),n.start(e),n.stop(e+.26)}playNoise({duration:t=.2,filterType:e="lowpass",startFreq:n=1200,endFreq:s=250,q:o=1,volume:r=.14,attack:a=.006,delay:c=0,distort:l=!1}){if(this.muted||(this.init(),!this.ctx||!this.noiseBuffer))return;const h=this.ctx.currentTime+c,u=this.ctx.createBufferSource();u.buffer=this.noiseBuffer;const d=Math.max(.01,this.noiseBuffer.duration-t-.05),p=Math.random()*d,m=this.ctx.createBiquadFilter();m.type=e,m.Q.setValueAtTime(o,h),m.frequency.setValueAtTime(Math.max(30,n),h),s!==n&&m.frequency.exponentialRampToValueAtTime(Math.max(30,s),h+t);const _=this.ctx.createGain();_.gain.setValueAtTime(1e-4,h),_.gain.linearRampToValueAtTime(r,h+a),_.gain.exponentialRampToValueAtTime(8e-4,h+t);let g=m;if(u.connect(m),l&&this.gritCurve){const f=this.ctx.createWaveShaper();f.curve=this.gritCurve,g.connect(f),g=f}g.connect(_),_.connect(this.ctx.destination),u.start(h,p,t+.02)}playBody({startFreq:t=140,endFreq:e=42,duration:n=.18,type:s="sine",volume:o=.14,delay:r=0,distort:a=!1}){if(this.muted||(this.init(),!this.ctx))return;const c=this.ctx.currentTime+r,l=this.ctx.createOscillator();l.type=s,l.frequency.setValueAtTime(t,c),l.frequency.exponentialRampToValueAtTime(Math.max(20,e),c+n);const h=this.ctx.createGain();if(h.gain.setValueAtTime(1e-4,c),h.gain.linearRampToValueAtTime(o,c+.006),h.gain.exponentialRampToValueAtTime(8e-4,c+n),a&&this.gritCurve){const u=this.ctx.createWaveShaper();u.curve=this.gritCurve,l.connect(u),u.connect(h)}else l.connect(h);h.connect(this.ctx.destination),l.start(c),l.stop(c+n+.02)}jitter(t,e=.09){return t*(1+(Math.random()-.5)*2*e)}playShoot(t,e=0){t==="snowball"?(this.playBody({startFreq:this.jitter(145-e*12),endFreq:42,duration:.18,type:"sine",volume:.16,distort:!0}),this.playNoise({duration:.16,filterType:"bandpass",startFreq:this.jitter(950),endFreq:260,q:1.4,volume:.12})):t==="candycane"?(this.playNoise({duration:.065,filterType:"bandpass",startFreq:this.jitter(2200),endFreq:750,q:2.2,volume:.095}),this.playBody({startFreq:this.jitter(290+e*25),endFreq:95,duration:.07,type:"triangle",volume:.075,distort:!0})):t==="tinsel"?(this.playNoise({duration:.16+e*.04,filterType:"bandpass",startFreq:this.jitter(3600-e*450),endFreq:680,q:2.4,volume:.11+e*.02,distort:!0}),this.playNoise({duration:.08,filterType:"highpass",startFreq:2400,endFreq:1200,q:1.2,volume:.075,delay:.035,distort:!0}),e>=1&&this.playBody({startFreq:this.jitter(115),endFreq:38,duration:.22,type:"sine",volume:.11,distort:!0})):t==="snowglobe"?(this.playNoise({duration:.34,filterType:"bandpass",startFreq:this.jitter(1900),endFreq:520,q:3.2,volume:.09,attack:.04}),this.playBody({startFreq:this.jitter(1480),endFreq:1420,duration:.24,type:"sine",volume:.032})):t==="nutcracker"&&(this.playBody({startFreq:this.jitter(125-e*10),endFreq:28,duration:.34+e*.05,type:"sine",volume:.22,distort:!0}),this.playNoise({duration:.36+e*.06,filterType:"lowpass",startFreq:this.jitter(1650),endFreq:140,q:.9,volume:.18,distort:!0}))}playImpact(t){t==="snowball"?(this.playNoise({duration:.18,filterType:"bandpass",startFreq:this.jitter(1100),endFreq:220,q:1.1,volume:.1}),this.playBody({startFreq:95,endFreq:38,duration:.11,type:"sine",volume:.09})):t==="nutcracker"&&(this.playBody({startFreq:this.jitter(95),endFreq:26,duration:.32,type:"sine",volume:.18,distort:!0}),this.playNoise({duration:.3,filterType:"lowpass",startFreq:1100,endFreq:120,q:.8,volume:.14,distort:!0}))}playSplit(){this.playBody({startFreq:130,endFreq:36,duration:.24,type:"triangle",volume:.16,distort:!0}),this.playNoise({duration:.26,filterType:"bandpass",startFreq:1800,endFreq:320,q:1.6,volume:.14,distort:!0})}playBuild(){this.playBody({startFreq:165,endFreq:68,duration:.12,type:"triangle",volume:.14,distort:!0}),this.playNoise({duration:.09,filterType:"bandpass",startFreq:1400,endFreq:480,q:1.8,volume:.08})}playUpgrade(){this.playNoise({duration:.1,filterType:"bandpass",startFreq:2600,endFreq:900,q:2.5,volume:.08}),[392,493.88,587.33].forEach((t,e)=>{this.playBody({startFreq:t,endFreq:t*.995,duration:.32,type:"triangle",volume:.065,delay:e*.06})})}playSell(){this.playNoise({duration:.06,filterType:"highpass",startFreq:3200,endFreq:2200,volume:.05}),this.playBody({startFreq:1280,endFreq:1120,duration:.12,type:"sine",volume:.05})}playKill(){this.playNoise({duration:.11,filterType:"bandpass",startFreq:this.jitter(1350),endFreq:380,q:1.5,volume:.065})}playWaveStart(t=!1){if(t){this.playBody({startFreq:96,endFreq:42,duration:.85,type:"sawtooth",volume:.16,distort:!0}),this.playNoise({duration:.9,filterType:"bandpass",startFreq:480,endFreq:140,q:2.2,volume:.18,attack:.06,distort:!0});for(let e=0;e<4;e++)this.playNoise({duration:.09,filterType:"bandpass",startFreq:2800+e*250,endFreq:1400,q:3.5,volume:.075,delay:.14+e*.13})}else this.playBody({startFreq:164,endFreq:156,duration:.55,type:"sawtooth",volume:.085,distort:!0}),this.playNoise({duration:.5,filterType:"bandpass",startFreq:640,endFreq:420,q:4.5,volume:.075,attack:.08})}playWorkshopHit(){this.playBody({startFreq:115,endFreq:32,duration:.28,type:"sine",volume:.2,distort:!0}),this.playNoise({duration:.22,filterType:"lowpass",startFreq:720,endFreq:130,volume:.15,distort:!0})}}class Ym{constructor(t){this.callbacks=t,this.elTopHud=document.getElementById("top-hud"),this.elBuildDock=document.getElementById("build-dock"),this.elWaveIntel=document.getElementById("wave-intel"),this.elWaveIntelList=document.getElementById("wave-intel-list"),this.elInspector=document.getElementById("inspector-panel"),this.elFloating=document.getElementById("floating-layer"),this.elHealth=document.getElementById("hud-health"),this.elGold=document.getElementById("hud-gold"),this.elWaveLabel=document.getElementById("hud-wave-label"),this.elWave=document.getElementById("hud-wave"),this.elScore=document.getElementById("hud-score"),this.btnNextWave=document.getElementById("btn-next-wave"),this.elBtnWaveText=document.getElementById("btn-wave-text"),this.btnSpeed=document.getElementById("btn-speed"),this.btnPause=document.getElementById("btn-pause"),this.btnCamera=document.getElementById("btn-camera"),this.btnMute=document.getElementById("btn-mute"),this.elBanner=document.getElementById("banner-toast"),this.elBannerTitle=document.getElementById("banner-title"),this.elBannerSub=document.getElementById("banner-sub"),this.bannerTimer=null,this.elDockHint=document.getElementById("dock-hint"),this.elTowerCards=document.getElementById("tower-cards"),this.elInspStars=document.getElementById("insp-tier-stars"),this.elInspName=document.getElementById("insp-name"),this.elInspRole=document.getElementById("insp-role"),this.elInspDmg=document.getElementById("insp-dmg"),this.elInspRange=document.getElementById("insp-range"),this.elInspRate=document.getElementById("insp-rate"),this.elInspSpecial=document.getElementById("insp-special"),this.elInspKills=document.getElementById("insp-kills"),this.elInspUpgradeBox=document.getElementById("insp-upgrade-box"),this.elInspMaxedBox=document.getElementById("insp-maxed-box"),this.elInspNextName=document.getElementById("insp-next-name"),this.elInspNextDesc=document.getElementById("insp-next-desc"),this.elInspUpgradeCost=document.getElementById("insp-upgrade-cost"),this.elInspSellVal=document.getElementById("insp-sell-val"),this.btnUpgrade=document.getElementById("btn-upgrade"),this.btnSell=document.getElementById("btn-sell"),this.btnCloseInsp=document.getElementById("btn-close-insp"),this.elStartOverlay=document.getElementById("start-overlay"),this.elVictoryOverlay=document.getElementById("victory-overlay"),this.elGameOverOverlay=document.getElementById("gameover-overlay"),this.elBestRecord=document.getElementById("best-record"),this.cardElements={},this.buildTowerCards(),this.bindEvents(),this.loadBestRecord()}buildTowerCards(){this.elTowerCards.innerHTML="";for(const t of Us){const e=sn[t],n=document.createElement("button");n.className="tower-card",n.type="button",n.dataset.towerId=t,n.innerHTML=`
        <span class="card-hotkey">${e.hotkey}</span>
        <span class="card-icon">${e.icon}</span>
        <span class="card-name">${e.tiers[0].name}</span>
        <span class="card-role">${e.role}</span>
        <span class="card-cost">🍬 ${e.baseCost}</span>
      `,n.addEventListener("click",()=>this.callbacks.onSelectBuildTower(t)),this.elTowerCards.appendChild(n),this.cardElements[t]=n}}bindEvents(){document.getElementById("btn-play").addEventListener("click",()=>{this.elStartOverlay.classList.add("hidden"),this.elTopHud.classList.remove("hidden"),this.elBuildDock.classList.remove("hidden"),this.elWaveIntel.classList.remove("hidden"),this.callbacks.onStartGame()}),document.getElementById("btn-endless").addEventListener("click",()=>{this.elVictoryOverlay.classList.add("hidden"),this.callbacks.onContinueEndless()}),document.getElementById("btn-restart-vic").addEventListener("click",()=>{this.elVictoryOverlay.classList.add("hidden"),this.callbacks.onRestart()}),document.getElementById("btn-restart").addEventListener("click",()=>{this.elGameOverOverlay.classList.add("hidden"),this.callbacks.onRestart()}),this.btnNextWave.addEventListener("click",()=>this.callbacks.onStartWave()),this.btnSpeed.addEventListener("click",()=>this.callbacks.onToggleSpeed()),this.btnPause.addEventListener("click",()=>this.callbacks.onTogglePause()),this.btnCamera.addEventListener("click",()=>this.callbacks.onResetCamera()),this.btnMute.addEventListener("click",()=>this.callbacks.onToggleMute()),this.btnCloseInsp.addEventListener("click",()=>this.callbacks.onCloseInspector()),this.btnUpgrade.addEventListener("click",()=>this.callbacks.onUpgradeTower()),this.btnSell.addEventListener("click",()=>this.callbacks.onSellTower());const t=document.getElementById("btn-toggle-dock");t&&t.addEventListener("click",()=>{const e=this.elBuildDock.classList.toggle("dock-collapsed");t.textContent=e?"▴ Defenses":"▾"}),document.querySelectorAll(".target-btn").forEach(e=>{e.addEventListener("click",()=>{this.callbacks.onChangeTargetMode(e.dataset.target)})})}loadBestRecord(){const t=Number(localStorage.getItem("sw_best_wave")||0),e=Number(localStorage.getItem("sw_best_score")||0);t>0&&(this.elBestRecord.textContent=`🏆 Personal Best: Wave ${t} · ${e.toLocaleString()} pts`,this.elBestRecord.classList.remove("hidden"))}updateHUD({health:t,maxHealth:e,gold:n,wave:s,endlessMode:o,score:r,waveActive:a,selectedBuildId:c}){this.elHealth.textContent=`${t} / ${e}`,this.elGold.textContent=n.toLocaleString(),this.elScore.textContent=r.toLocaleString(),o?(this.elWaveLabel.textContent="ENDLESS",this.elWave.textContent=`Wave ${s}`):(this.elWaveLabel.textContent="WAVE",this.elWave.textContent=`${s} / ${In.maxStandardWaves}`),this.btnNextWave.disabled=a,this.elBtnWaveText.textContent=a?`Wave ${s} In Progress`:`Start Wave ${s+1}`;for(const l of Us){const h=this.cardElements[l],u=sn[l].baseCost;h.classList.toggle("cant-afford",n<u),h.classList.toggle("selected",c===l)}if(c){const l=sn[c];this.elDockHint.textContent=`Placing ${l.tiers[0].name} (🍬 ${l.baseCost}) — Click a glowing snow pad · Right-click or Esc to cancel`}else this.elDockHint.textContent="Select a festive defense (1–5) then click a glowing snow pad, or click a placed tower to upgrade"}updateWaveIntel(t){this.elWaveIntelList.innerHTML="";for(const e of t.entries){const n=document.createElement("span");n.className="intel-chip"+(e.type==="krampus"?" boss-chip":""),n.textContent=`${e.icon} ${e.count}× ${e.name}`,this.elWaveIntelList.appendChild(n)}}showInspector(t,e){this.elInspector.classList.remove("hidden");const n=t.tierIndex+1;this.elInspStars.textContent="★".repeat(n)+"☆".repeat(3-n),this.elInspName.textContent=t.stats.name,this.elInspRole.textContent=`${t.config.role} · Tier ${n}`,this.elInspDmg.textContent=t.stats.damage,this.elInspRange.textContent=`${t.stats.range.toFixed(1)}m`,this.elInspRate.textContent=`${t.stats.fireRate.toFixed(2)}/s`,this.elInspSpecial.textContent=t.stats.special,this.elInspKills.textContent=t.kills,this.elInspSellVal.textContent=t.sellValue,document.querySelectorAll(".target-btn").forEach(s=>{s.classList.toggle("active",s.dataset.target===t.targetMode)}),t.nextTier?(this.elInspUpgradeBox.classList.remove("hidden"),this.elInspMaxedBox.classList.add("hidden"),this.elInspNextName.textContent=t.nextTier.name,this.elInspNextDesc.textContent=t.nextTier.desc,this.elInspUpgradeCost.textContent=`🍬 ${t.nextTier.upgradeCost}`,this.btnUpgrade.disabled=e<t.nextTier.upgradeCost):(this.elInspUpgradeBox.classList.add("hidden"),this.elInspMaxedBox.classList.remove("hidden"))}hideInspector(){this.elInspector.classList.add("hidden")}showBanner(t,e,n=!1){this.elBannerTitle.textContent=t,this.elBannerSub.textContent=e,this.elBanner.classList.toggle("boss-banner",n),this.elBanner.classList.remove("hidden"),this.bannerTimer&&clearTimeout(this.bannerTimer),this.bannerTimer=setTimeout(()=>{this.elBanner.classList.add("hidden")},n?4200:2800)}spawnFloatingText(t,e,n,s="#fef08a"){this.elFloating.childElementCount>=22&&this.elFloating.firstElementChild?.remove();const o=document.createElement("div");o.className="float-pop",o.style.left=`${t}px`,o.style.top=`${e}px`,o.style.color=s,o.textContent=n,this.elFloating.appendChild(o),setTimeout(()=>o.remove(),950)}setSpeedButton(t){this.btnSpeed.textContent=`${t}x`,this.btnSpeed.classList.toggle("active-toggle",t>1)}setPauseButton(t){this.btnPause.textContent=t?"▶":"⏸",this.btnPause.classList.toggle("active-toggle",t)}setMuteButton(t){this.btnMute.textContent=t?"🔇":"🔊"}showVictory({score:t,health:e,towersBuilt:n}){document.getElementById("vic-score").textContent=t.toLocaleString(),document.getElementById("vic-hp").textContent=e,document.getElementById("vic-towers").textContent=n,this.elVictoryOverlay.classList.remove("hidden")}showGameOver({wave:t,score:e,bestWave:n}){document.getElementById("go-wave").textContent=t,document.getElementById("go-score").textContent=e.toLocaleString(),document.getElementById("go-best").textContent=n,this.elGameOverOverlay.classList.remove("hidden")}}const jm=["imp","gingerbread","wraith","coalGolem","coalMini","acolyte","snowBat","krampusCrow","evilSnowman","krampus"];class Km{constructor(t){this.onOpenChange=t,this.isOpen=!1,this.category="towers",this.selectedId="snowball",this.selectedTier=0,this.sideBySide=!1,this.autoSpin=!1,this.overlay=document.getElementById("preview-overlay"),this.canvasWrap=document.getElementById("preview-canvas-wrap"),this.elTabs=document.getElementById("preview-entity-tabs"),this.elTierRow=document.getElementById("preview-tier-row"),this.elInfoTitle=document.getElementById("preview-info-title"),this.elInfoSub=document.getElementById("preview-info-sub"),this.elInfoStats=document.getElementById("preview-info-stats"),this.btnSideBySide=document.getElementById("btn-preview-compare"),this.btnAutoSpin=document.getElementById("btn-preview-spin"),this.btnTestFire=document.getElementById("btn-preview-fire"),this.scene=null,this.camera=null,this.renderer=null,this.controls=null,this.effects=null,this.showcaseGroup=null,this.displayedEntries=[],this.rafId=null,this.clock=new zc,this.elapsed=0,this.bindUI()}bindUI(){document.getElementById("btn-close-preview").addEventListener("click",()=>this.close()),this.overlay.addEventListener("click",t=>{t.target===this.overlay&&this.close()}),document.querySelectorAll(".preview-cat-btn").forEach(t=>{t.addEventListener("click",()=>{this.category=t.dataset.cat,this.selectedId=this.category==="towers"?"snowball":"krampus",this.selectedTier=0,this.sideBySide=!1,this.syncControlsUI(),this.rebuildTabs(),this.loadCurrentModel()})}),document.querySelectorAll(".preview-tier-btn").forEach(t=>{t.addEventListener("click",()=>{this.selectedTier=Number(t.dataset.tier),this.sideBySide=!1,this.syncControlsUI(),this.loadCurrentModel()})}),this.btnSideBySide.addEventListener("click",()=>{this.sideBySide=!this.sideBySide,this.syncControlsUI(),this.loadCurrentModel()}),this.btnAutoSpin.addEventListener("click",()=>{this.autoSpin=!this.autoSpin,this.btnAutoSpin.classList.toggle("active-toggle",this.autoSpin)}),this.btnTestFire.addEventListener("click",()=>this.triggerTestFire())}initThreeIfNeeded(){if(this.renderer)return;const t=this.canvasWrap.clientWidth||680,e=this.canvasWrap.clientHeight||420;this.scene=new Uc,this.scene.background=new qt(990520),this.camera=new Ue(42,t/e,.1,100),this.camera.position.set(0,2.9,5.4),this.renderer=new Lc({antialias:!0}),this.renderer.setSize(t,e),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.shadowMap.enabled=!0,this.renderer.toneMapping=vr,this.renderer.toneMappingExposure=1.15,this.canvasWrap.appendChild(this.renderer.domElement),this.controls=new Hc(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.dampingFactor=.08,this.controls.target.set(0,1.1,0),this.controls.minDistance=2.2,this.controls.maxDistance=14,this.controls.maxPolarAngle=Math.PI*.49,this.scene.add(new Oc(14412542,3359061,1.25));const n=new Vi(16777215,1.6);n.position.set(5,9,6),n.castShadow=!0,this.scene.add(n);const s=new Vi(8246268,.9);s.position.set(-6,5,-5),this.scene.add(s);const o=new Vi(16764807,.6);o.position.set(4,3,-4),this.scene.add(o);const r=new E(new Je(9,40),new j({color:1976635,roughness:.75,metalness:.15}));r.rotation.x=-Math.PI/2,r.receiveShadow=!0,this.scene.add(r),this.showcaseGroup=new ut,this.scene.add(this.showcaseGroup),this.effects=new qc(this.scene),window.addEventListener("resize",()=>this.handleResize())}handleResize(){if(!this.isOpen||!this.renderer)return;const t=this.canvasWrap.clientWidth,e=this.canvasWrap.clientHeight;t<=0||e<=0||(this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.renderer.setSize(t,e))}open(t=null){t&&sn[t]&&(this.category="towers",this.selectedId=t),this.isOpen=!0,this.overlay.classList.remove("hidden"),this.initThreeIfNeeded(),this.handleResize(),this.syncControlsUI(),this.rebuildTabs(),this.loadCurrentModel(),this.onOpenChange&&this.onOpenChange(!0),this.clock.getDelta(),this.animate()}close(){this.isOpen&&(this.isOpen=!1,this.overlay.classList.add("hidden"),this.rafId&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.onOpenChange&&this.onOpenChange(!1))}syncControlsUI(){document.querySelectorAll(".preview-cat-btn").forEach(e=>{e.classList.toggle("active-toggle",e.dataset.cat===this.category)});const t=this.category==="towers";this.elTierRow.classList.toggle("hidden",!t),this.btnSideBySide.classList.toggle("hidden",!t),this.btnTestFire.classList.toggle("hidden",!t),this.btnSideBySide.classList.toggle("active-toggle",this.sideBySide),this.btnAutoSpin.classList.toggle("active-toggle",this.autoSpin),document.querySelectorAll(".preview-tier-btn").forEach(e=>{const n=Number(e.dataset.tier);e.classList.toggle("active-toggle",!this.sideBySide&&n===this.selectedTier)})}rebuildTabs(){this.elTabs.innerHTML="";const t=this.category==="towers"?Us:jm;for(const e of t){const n=this.category==="towers"?sn[e]:Xi[e],s=document.createElement("button");s.type="button",s.className="preview-tab-btn"+(e===this.selectedId?" active":"");const o=this.category==="towers"?n.tiers[0].name.split(" ")[0]:n.name;s.innerHTML=`<span>${n.icon}</span><span>${o}</span>`,s.addEventListener("click",()=>{this.selectedId=e,this.rebuildTabs(),this.loadCurrentModel()}),this.elTabs.appendChild(s)}}createPedestal(t=0,e=1.25){const n=new ut;n.position.set(t,0,0);const s=new E(new lt(e,e*1.1,.24,16),new j({color:3359061,roughness:.65,metalness:.25}));s.position.y=.12,s.receiveShadow=!0,n.add(s);const o=new E(new Gt(e*.96,.045,8,28),new j({color:3718648,emissive:165063,emissiveIntensity:.8}));return o.rotation.x=Math.PI/2,o.position.y=.24,n.add(o),n}loadCurrentModel(){for(;this.showcaseGroup.children.length>0;)this.showcaseGroup.remove(this.showcaseGroup.children[0]);if(this.effects.clear(),this.displayedEntries=[],this.category==="towers"){const t=sn[this.selectedId];if(this.sideBySide){const e=[-3.1,0,3.1];for(let n=0;n<3;n++){const s=this.createPedestal(e[n],1.18);this.showcaseGroup.add(s);const o=gr(this.selectedId,n);o.root.position.set(e[n],.24,0),this.showcaseGroup.add(o.root),this.displayedEntries.push({parts:o,tier:n,recoil:0,pos:new T(e[n],.24,0)})}this.camera.position.set(0,3.8,8.8),this.controls.target.set(0,1.35,0),this.controls.update(),this.elInfoTitle.textContent=`${t.icon} ${t.tiers[0].name} — All 3 Tiers`,this.elInfoSub.textContent=`Left → Right: Tier 1 (${t.tiers[0].name}) · Tier 2 (${t.tiers[1].name}) · Tier 3 (${t.tiers[2].name})`,this.elInfoStats.innerHTML=t.tiers.map((n,s)=>`<div class="pstat"><span>Tier ${s+1}</span><strong>DMG ${n.damage} · RNG ${n.range}</strong></div>`).join("")}else{const e=this.createPedestal(0,1.35);this.showcaseGroup.add(e);const n=gr(this.selectedId,this.selectedTier);n.root.position.set(0,.24,0),this.showcaseGroup.add(n.root),this.displayedEntries.push({parts:n,tier:this.selectedTier,recoil:0,pos:new T(0,.24,0)}),this.camera.position.set(2.8,2.7,4.4),this.controls.target.set(0,1.25,0),this.controls.update();const s=t.tiers[this.selectedTier],o="★".repeat(this.selectedTier+1)+"☆".repeat(2-this.selectedTier);this.elInfoTitle.textContent=`${t.icon} ${s.name} (${o})`,this.elInfoSub.textContent=`${t.role} — ${s.desc}`,this.elInfoStats.innerHTML=`
          <div class="pstat"><span>Damage</span><strong>${s.damage}</strong></div>
          <div class="pstat"><span>Range</span><strong>${s.range}m</strong></div>
          <div class="pstat"><span>Fire Rate</span><strong>${s.fireRate}/s</strong></div>
          <div class="pstat"><span>Special</span><strong>${s.special}</strong></div>
        `}}else{const t=Xi[this.selectedId],e=this.createPedestal(0,t.isBoss?1.75:1.25);this.showcaseGroup.add(e);const n=Xc(this.selectedId),s=t.isFlying?.95:.26;n.root.position.set(0,s,0),this.showcaseGroup.add(n.root),this.displayedEntries.push({parts:{root:n.root,wingLeft:n.wingLeft,wingRight:n.wingRight,flapSpeed:n.flapSpeed||10,baseY:s},recoil:0,pos:new T(0,s,0),isEnemy:!0,isFlying:!!t.isFlying});const o=t.isBoss?6.6:4.3;this.camera.position.set(o*.55,t.isBoss?3.2:2.3,o*.85),this.controls.target.set(0,t.isBoss?1.8:1.05,0),this.controls.update(),this.elInfoTitle.textContent=`${t.icon} ${t.name}`,this.elInfoSub.textContent=t.isBoss?"Boss Demon — Appears every 5th wave!":t.isFlying?"🪽 Flying Enemy — Evades Ground-Only Snowball Mortars! (+35% dmg from Candy Cane Ballista)":t.splitType?"Fractures at 50% HP into 2 fast Mini Coal Golems!":t.id==="coalMini"?"Fast ember-core fragment split from a damaged Coal Golem":t.id==="evilSnowman"?"Ice-spiked frost juggernaut — Immune to frost slows!":t.slowImmune?"Immune to frost slows":t.regenPerSec?"Regenerates health over time":t.auraSpeedBoost?"Speeds up nearby minions with jingle-bell aura":"Krampus Minion",this.elInfoStats.innerHTML=`
        <div class="pstat"><span>Base HP</span><strong>${t.hp}</strong></div>
        <div class="pstat"><span>Speed</span><strong>${t.speed}</strong></div>
        <div class="pstat"><span>Armor</span><strong>${Math.round(t.armor*100)}%</strong></div>
        <div class="pstat"><span>Reward</span><strong>🍬 ${t.reward}</strong></div>
      `}}triggerTestFire(){if(this.category==="towers")for(const t of this.displayedEntries){t.recoil=1;const e=t.parts.root.rotation.y,n=t.parts.turret?t.parts.turret.rotation.y:0,s=e+n,o=t.parts.muzzleOffset?t.parts.muzzleOffset.clone():new T(0,1.5,1);o.applyAxisAngle(new T(0,1,0),s);const r=t.pos.clone().add(o),a=new T(Math.sin(s),.16,Math.cos(s)).normalize(),c={position:t.pos.clone().add(new T(Math.sin(s)*3.4,0,Math.cos(s)*3.4)),dead:!1,reachedEnd:!1};if(this.selectedId==="tinsel"){const l=r.clone(),h=t.pos.clone().add(new T(Math.sin(s)*2.5,1.1,Math.cos(s)*2.5)),u=t.pos.clone().add(new T(Math.sin(s+.55)*3.2,.9,Math.cos(s+.55)*3.2));this.effects.spawnLightningChain([l,h,u],t.tier);const d=t.tier===0?16436245:t.tier===1?3718648:12616956;this.effects.spawnBurst(h,d,10,3.2)}else this.selectedId==="snowglobe"?this.effects.spawnFrostGlobePulse(t.pos,3.2+t.tier*.5,t.tier):this.selectedId==="nutcracker"?(this.effects.spawnCannonFiringFX(r,a,"nutcracker",t.tier),this.effects.spawnProjectile({startPos:r,target:c,tower:{tierIndex:t.tier},speed:14,arcHeight:1.1,style:"nutcracker",onImpact:l=>this.effects.spawnNutcrackerImpact(l,1.9+t.tier*.3,t.tier)})):this.selectedId==="snowball"?(this.effects.spawnCannonFiringFX(r,a,"snowball",t.tier),this.effects.spawnProjectile({startPos:r,target:c,tower:{tierIndex:t.tier},speed:11,arcHeight:1.9,style:"snowball",onImpact:l=>this.effects.spawnSnowballImpact(l,2+t.tier*.35,t.tier)})):(this.effects.spawnCannonFiringFX(r,a,"candycane",t.tier),this.effects.spawnProjectile({startPos:r,target:c,tower:{tierIndex:t.tier},speed:22,arcHeight:.2,style:"candycane",onImpact:l=>this.effects.spawnCandyImpact(l,t.tier>=1)}))}}animate(){if(!this.isOpen)return;this.rafId=requestAnimationFrame(()=>this.animate());const t=Math.min(this.clock.getDelta(),.05);this.elapsed+=t,this.controls.update();for(const e of this.displayedEntries){if(this.autoSpin&&(e.parts.root.rotation.y+=t*.55),e.isEnemy&&e.isFlying){const n=Math.sin(this.elapsed*e.parts.flapSpeed);e.parts.root.position.y=e.parts.baseY+Math.sin(this.elapsed*2.8)*.16,e.parts.wingLeft&&e.parts.wingRight&&(e.parts.wingLeft.rotation.z=n*.68,e.parts.wingRight.rotation.z=-n*.68)}if(e.isEnemy||Wc(e.parts,this.selectedId,e.tier??0,t,this.elapsed,(e.tier??0)*1.4,!1,e.recoil>0),e.recoil>0){e.recoil=Math.max(0,e.recoil-t*3.8);const n=Math.sin(e.recoil*Math.PI*.5);if(e.parts.barrel){const s=e.parts.baseBarrelZ??0;e.parts.barrel.position.z=s-n*.38,this.selectedId==="nutcracker"||this.selectedId==="snowball"?(e.parts.barrel.rotation.x=-n*.2,e.parts.turret.rotation.x=-n*.08):e.parts.spinner&&(e.parts.spinner.rotation.z+=t*18)}else e.parts.turret&&e.parts.turret.scale.setScalar(1+n*.25)}else e.parts.turret&&(e.parts.turret.rotation.x=0);Vc(e.parts.crewRig,t,this.elapsed,e.recoil)}this.effects.update(t),this.renderer.render(this.scene,this.camera)}}class $m{constructor(){this.canvas=document.getElementById("game-canvas"),this.scene=new Uc,this.camera=new Ue(46,window.innerWidth/window.innerHeight,.5,180),this.defaultCamPos=new T(0,26,27),this.defaultCamTarget=new T(0,0,-1),this.camera.position.copy(this.defaultCamPos),this.renderer=new Lc({canvas:this.canvas,antialias:!0,powerPreference:"high-performance"}),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=nc,this.renderer.toneMapping=vr,this.renderer.toneMappingExposure=1.08,this.controls=new Hc(this.camera,this.canvas),this.controls.target.copy(this.defaultCamTarget),this.controls.enableDamping=!0,this.controls.dampingFactor=.08,this.controls.maxPolarAngle=Math.PI*.43,this.controls.minPolarAngle=.35,this.controls.minDistance=12,this.controls.maxDistance=46,this.controls.update(),this.world=new Cm(this.scene);const{padMeshes:t}=this.world.build();this.padMeshes=t,this.padOccupied=new Map,this.effects=new qc(this.scene),this.waveManager=new Wm,this.sound=new qm,this.started=!1,this.paused=!1,this.gameOver=!1,this.victoryShown=!1,this.gameSpeed=1,this.health=In.startingHealth,this.gold=In.startingGold,this.score=0,this.towers=[],this.enemies=[],this.selectedBuildId=null,this.inspectedTower=null,this.hoveredPad=null,this.rangeRing=this.createRangeRing(),this.scene.add(this.rangeRing),this.raycaster=new fm,this.pointer=new gt,this.pointerDownPos={x:0,y:0},this.ui=new Ym({onStartGame:()=>this.startGame(),onStartWave:()=>this.triggerNextWave(),onSelectBuildTower:n=>this.selectBuildTower(n),onToggleSpeed:()=>this.toggleSpeed(),onTogglePause:()=>this.togglePause(),onResetCamera:()=>this.resetCamera(),onToggleMute:()=>this.toggleMute(),onCloseInspector:()=>this.clearInspection(),onUpgradeTower:()=>this.upgradeInspectedTower(),onSellTower:()=>this.sellInspectedTower(),onChangeTargetMode:n=>this.changeTargetMode(n),onContinueEndless:()=>this.enterEndlessMode(),onRestart:()=>this.restartGame()}),this.pausedByPreview=!1,this.previewer=new Km(n=>{n?(this.pausedByPreview=!this.paused,this.paused=!0):this.pausedByPreview&&(this.paused=!1,this.pausedByPreview=!1),this.ui.setPauseButton(this.paused)});const e=()=>{const n=this.inspectedTower?this.inspectedTower.typeId:null;this.previewer.open(n)};document.getElementById("btn-preview-start")?.addEventListener("click",e),document.getElementById("btn-preview-hud")?.addEventListener("click",e),this.bindInputEvents(),this.clock=new zc,this.elapsedTime=0,this.animate()}createRangeRing(){const t=new ut,e=new Je(1,48);e.rotateX(-Math.PI/2);const n=new pe({color:3718648,transparent:!0,opacity:.16,depthWrite:!1});t.add(new E(e,n));const s=new $n(.96,1,48);s.rotateX(-Math.PI/2);const o=new pe({color:8246268,transparent:!0,opacity:.72,depthWrite:!1});return t.add(new E(s,o)),t.visible=!1,t}showRangeRing(t,e,n){this.rangeRing.position.set(t,.2,e),this.rangeRing.scale.set(n,1,n),this.rangeRing.visible=!0}hideRangeRing(){this.rangeRing.visible=!1}bindInputEvents(){window.addEventListener("resize",()=>{this.camera.aspect=window.innerWidth/window.innerHeight,this.camera.updateProjectionMatrix(),this.renderer.setSize(window.innerWidth,window.innerHeight)}),this.canvas.addEventListener("pointermove",t=>this.onPointerMove(t)),this.canvas.addEventListener("pointerdown",t=>{this.pointerDownPos={x:t.clientX,y:t.clientY}}),this.canvas.addEventListener("pointerup",t=>this.onPointerUp(t)),this.canvas.addEventListener("contextmenu",t=>{this.selectedBuildId&&(t.preventDefault(),this.selectedBuildId=null,this.hideRangeRing(),this.refreshHUD())}),window.addEventListener("keydown",t=>{if(t.key==="Escape"&&this.previewer.isOpen){this.previewer.close();return}if(t.key.toLowerCase()==="p"){this.previewer.isOpen?this.previewer.close():this.previewer.open(this.inspectedTower?this.inspectedTower.typeId:null);return}if(!this.started||this.gameOver||this.previewer.isOpen)return;const e=["1","2","3","4","5"].indexOf(t.key);e!==-1?this.selectBuildTower(Us[e]):t.key==="Escape"?(this.selectedBuildId=null,this.clearInspection(),this.refreshHUD()):t.key===" "?(t.preventDefault(),this.togglePause()):t.key.toLowerCase()==="r"?this.resetCamera():t.key.toLowerCase()==="m"&&this.toggleMute()})}updatePointer(t){const e=this.canvas.getBoundingClientRect();this.pointer.x=(t.clientX-e.left)/e.width*2-1,this.pointer.y=-((t.clientY-e.top)/e.height)*2+1}onPointerMove(t){if(!this.started)return;if(this.updatePointer(t),this.raycaster.setFromCamera(this.pointer,this.camera),this.hoveredPad){const n=this.padOccupied.has(this.hoveredPad.userData.padId);this.hoveredPad.userData.ringMat.color.setHex(n?16498468:3718648),this.hoveredPad.userData.ringMat.emissiveIntensity=n?.25:.55,this.hoveredPad=null}const e=this.raycaster.intersectObjects(this.padMeshes,!1);if(e.length>0){const n=e[0].object,s=n.userData.padId,o=this.padOccupied.has(s);if(this.hoveredPad=n,this.selectedBuildId&&!o){n.userData.ringMat.color.setHex(4906624),n.userData.ringMat.emissiveIntensity=1.4;const r=sn[this.selectedBuildId];this.showRangeRing(n.userData.padData.x,n.userData.padData.z,r.tiers[0].range),this.canvas.style.cursor="pointer";return}this.canvas.style.cursor=o?"pointer":"default"}else this.canvas.style.cursor="default";this.selectedBuildId&&!this.inspectedTower&&this.hideRangeRing()}onPointerUp(t){if(!this.started||t.button!==0||Math.hypot(t.clientX-this.pointerDownPos.x,t.clientY-this.pointerDownPos.y)>6)return;this.updatePointer(t),this.raycaster.setFromCamera(this.pointer,this.camera);const n=this.raycaster.intersectObjects(this.padMeshes,!1);if(n.length>0){const r=n[0].object,a=r.userData.padId,c=this.padOccupied.get(a);if(c){this.selectedBuildId=null,this.inspectTower(c),this.refreshHUD();return}if(this.selectedBuildId){this.tryBuildTower(this.selectedBuildId,r.userData.padData);return}}const s=this.towers.map(r=>r.group),o=this.raycaster.intersectObjects(s,!0);if(o.length>0){const r=o[0].object.userData.tower;if(r){this.selectedBuildId=null,this.inspectTower(r),this.refreshHUD();return}}this.clearInspection()}startGame(){this.started=!0,this.sound.init(),this.sound.startAmbience(),this.ui.updateWaveIntel(this.waveManager.getNextWavePreview()),this.refreshHUD(),this.ui.showBanner("DEFEND THE WORKSHOP!","Place festive towers on glowing pads, then press Start Wave 1.")}selectBuildTower(t){this.gold<sn[t].baseCost||(this.clearInspection(),this.selectedBuildId=this.selectedBuildId===t?null:t,this.selectedBuildId||this.hideRangeRing(),this.refreshHUD())}tryBuildTower(t,e){const n=sn[t];if(this.gold<n.baseCost)return;this.gold-=n.baseCost;const s=new Um(t,e,this.scene);this.towers.push(s),this.padOccupied.set(e.id,s);const o=this.padMeshes.find(r=>r.userData.padId===e.id);o&&(o.userData.ringMat.color.setHex(16498468),o.userData.ringMat.emissiveIntensity=.25),this.effects.spawnBurst(new T(e.x,1,e.z),16707722,14,3.5),this.sound.playBuild(),this.selectedBuildId=null,this.inspectTower(s),this.refreshHUD()}inspectTower(t){this.inspectedTower=t,this.showRangeRing(t.position.x,t.position.z,t.stats.range),this.ui.showInspector(t,this.gold)}clearInspection(){this.inspectedTower=null,this.ui.hideInspector(),this.selectedBuildId||this.hideRangeRing()}upgradeInspectedTower(){if(!this.inspectedTower||!this.inspectedTower.nextTier)return;const t=this.inspectedTower.nextTier.upgradeCost;this.gold<t||(this.gold-=t,this.inspectedTower.upgrade(),this.sound.playUpgrade(),this.effects.spawnBurst(this.inspectedTower.position.clone().add(new T(0,1.5,0)),16498468,20,4.8),this.effects.spawnShockwave(this.inspectedTower.position,2.2,16707722),this.showRangeRing(this.inspectedTower.position.x,this.inspectedTower.position.z,this.inspectedTower.stats.range),this.refreshHUD(),this.ui.showInspector(this.inspectedTower,this.gold))}sellInspectedTower(){if(!this.inspectedTower)return;const t=this.inspectedTower,e=t.sellValue;this.gold+=e,this.padOccupied.delete(t.padId);const n=this.padMeshes.find(s=>s.userData.padId===t.padId);n&&(n.userData.ringMat.color.setHex(3718648),n.userData.ringMat.emissiveIntensity=.55),this.spawnWorldPopup(t.position,`+${e} 🍬`,"#fef08a"),t.destroy(),this.towers=this.towers.filter(s=>s!==t),this.sound.playSell(),this.clearInspection(),this.refreshHUD()}changeTargetMode(t){this.inspectedTower&&(this.inspectedTower.targetMode=t,this.ui.showInspector(this.inspectedTower,this.gold))}triggerNextWave(){if(this.waveManager.active||this.gameOver)return;const t=this.waveManager.startNextWave();this.sound.setBossMode(t.isBossWave),this.sound.playWaveStart(t.isBossWave),this.ui.showBanner(`WAVE ${t.waveNumber}`,t.title,t.isBossWave),this.refreshHUD()}onTowerFire(t,e,n){const s=t.getMuzzleWorldPos(),o=t.getForwardDir(),r=t.stats;if(this.sound.playShoot(t.typeId,t.tierIndex),t.typeId==="snowball")this.effects.spawnCannonFiringFX(s,o,"snowball",t.tierIndex),this.effects.spawnProjectile({startPos:s,target:e,tower:t,speed:14,arcHeight:2.8,style:"snowball",onImpact:a=>{this.sound.playImpact("snowball"),this.effects.spawnSnowballImpact(a,r.splashRadius,t.tierIndex);for(const c of n){if(c.dead||c.reachedEnd||c.isFlying)continue;const l=Math.hypot(c.position.x-a.x,c.position.z-a.z);if(l<=r.splashRadius){const h=1-l/r.splashRadius*.35;this.damageEnemy(c,r.damage*h,0,t),c.applySlow(r.slowFactor,r.slowDuration)}}}});else if(t.typeId==="candycane")this.effects.spawnCannonFiringFX(s,o,"candycane",t.tierIndex),this.effects.spawnProjectile({startPos:s,target:e,tower:t,speed:28,arcHeight:.3,style:"candycane",onImpact:a=>{const c=Math.random()<r.critChance,l=e.isFlying&&t.config.antiAirBonus?t.config.antiAirBonus:1,h=(c?r.damage*r.critMult:r.damage)*l;this.effects.spawnCandyImpact(a,c),c&&this.spawnWorldPopup(a,`CRIT ${Math.round(h)}!`,"#fef08a"),!e.dead&&!e.reachedEnd&&this.damageEnemy(e,h,.15,t)}});else if(t.typeId==="tinsel"){const a=new Set([e]),c=[s,e.getHitPoint()];let l=e;for(let d=1;d<r.chainCount;d++){let p=null,m=r.chainRange;for(const _ of n){if(_.dead||_.reachedEnd||a.has(_))continue;const g=_.position.distanceTo(l.position);g<m&&(m=g,p=_)}if(!p)break;a.add(p),c.push(p.getHitPoint()),l=p}this.effects.spawnLightningChain(c,t.tierIndex);const h=t.tierIndex===0?16436245:t.tierIndex===1?3718648:12616956;for(const d of a)this.effects.spawnBurst(d.getHitPoint(),h,5+t.tierIndex*3,3.2);let u=0;for(const d of a){const p=Math.pow(.88,u++);this.damageEnemy(d,r.damage*p,.25,t)}}else if(t.typeId==="snowglobe"){this.effects.spawnFrostGlobePulse(t.position,r.range,t.tierIndex);for(const a of n){if(a.dead||a.reachedEnd)continue;if(Math.hypot(a.position.x-t.position.x,a.position.z-t.position.z)<=r.range){const h=a.slowTimer>0&&r.shatterBonus?r.shatterBonus:1;this.damageEnemy(a,r.damage*h,.2,t),a.applySlow(r.slowFactor,r.slowDuration)}}}else t.typeId==="nutcracker"&&(this.effects.spawnCannonFiringFX(s,o,"nutcracker",t.tierIndex),this.effects.spawnProjectile({startPos:s,target:e,tower:t,speed:22,arcHeight:1.5,style:"nutcracker",onImpact:a=>{this.sound.playImpact("nutcracker"),this.effects.spawnNutcrackerImpact(a,r.splashRadius,t.tierIndex);for(const c of n){if(c.dead||c.reachedEnd)continue;if(Math.hypot(c.position.x-a.x,c.position.z-a.z)<=r.splashRadius){const h=c===e?1:.65;this.damageEnemy(c,r.damage*h,r.armorPierce,t),r.burnDps>0&&c.applyBurn(r.burnDps,r.burnDuration)}}}}))}damageEnemy(t,e,n,s){const o=t.dead;t.takeDamage(e,n,s),!o&&t.dead&&this.onEnemyKilled(t)}onEnemyKilled(t){if(this.gold+=t.reward,this.score+=t.scoreValue,this.sound.playKill(),t.shouldSplit&&t.splitType&&t.splitCount>0){this.sound.playSplit(),this.effects.spawnBurst(t.position.clone().add(new T(0,.9,0)),16739072,22,5.5),this.effects.spawnDebrisBurst(t.position.clone().add(new T(0,.8,0)),3883602,10,4.5,!1),this.effects.spawnShockwave(t.position,1.8,16743168),this.spawnWorldPopup(t.position,"SPLIT! 🔥","#fb923c");for(let e=0;e<t.splitCount;e++){const n=e/t.splitCount*Math.PI*2+Math.random()*.8,s=t.position.clone().add(new T(Math.cos(n)*.65,0,Math.sin(n)*.65)),o=new Qa(t.splitType,t.waveMultiplier,this.scene);o.setPathState(s,t.waypointIndex,t.pathProgress),this.enemies.push(o)}}else this.effects.spawnBurst(t.position.clone().add(new T(0,.8,0)),t.isBoss?16498468:15680580,t.isBoss?32:12,t.isBoss?6.5:4),this.spawnWorldPopup(t.position,`+${t.reward} 🍬`,"#fef08a");t.destroy(),this.refreshHUD()}spawnWorldPopup(t,e,n){const s=t.clone();if(s.y+=1.8,s.project(this.camera),s.z>1)return;const o=(s.x*.5+.5)*window.innerWidth,r=(-s.y*.5+.5)*window.innerHeight;this.ui.spawnFloatingText(o,r,e,n)}checkWaveCompletion(){if(!this.waveManager.active||!this.waveManager.isSpawningDone()||this.enemies.length>0)return;this.waveManager.active=!1,this.sound.setBossMode(!1);const t=30+this.waveManager.waveNumber*12;this.gold+=t,this.score+=100*this.waveManager.waveNumber,this.saveBestRecord(),this.waveManager.waveNumber===In.maxStandardWaves&&!this.victoryShown?(this.victoryShown=!0,this.ui.showVictory({score:this.score,health:this.health,towersBuilt:this.towers.length})):this.ui.showBanner(`WAVE ${this.waveManager.waveNumber} CLEARED!`,`Workshop Bonus: +${t} Candy Gold`),this.ui.updateWaveIntel(this.waveManager.getNextWavePreview()),this.refreshHUD()}enterEndlessMode(){this.waveManager.endlessMode=!0,this.ui.updateWaveIntel(this.waveManager.getNextWavePreview()),this.refreshHUD(),this.ui.showBanner("ENDLESS WINTER SIEGE","How many waves can Santa's Workshop survive?")}triggerGameOver(){this.gameOver=!0,this.waveManager.active=!1,this.saveBestRecord();const t=Number(localStorage.getItem("sw_best_wave")||this.waveManager.waveNumber);this.ui.showGameOver({wave:this.waveManager.waveNumber,score:this.score,bestWave:t})}saveBestRecord(){const t=Number(localStorage.getItem("sw_best_wave")||0),e=Number(localStorage.getItem("sw_best_score")||0);this.waveManager.waveNumber>t&&localStorage.setItem("sw_best_wave",String(this.waveManager.waveNumber)),this.score>e&&localStorage.setItem("sw_best_score",String(this.score))}restartGame(){this.towers.forEach(t=>t.destroy()),this.enemies.forEach(t=>t.destroy()),this.effects.clear(),this.towers=[],this.enemies=[],this.padOccupied.clear(),this.padMeshes.forEach(t=>{t.userData.ringMat.color.setHex(3718648),t.userData.ringMat.emissiveIntensity=.55}),this.waveManager.reset(),this.health=In.startingHealth,this.gold=In.startingGold,this.score=0,this.gameOver=!1,this.victoryShown=!1,this.paused=!1,this.gameSpeed=1,this.selectedBuildId=null,this.clearInspection(),this.ui.setSpeedButton(1),this.ui.setPauseButton(!1),this.ui.updateWaveIntel(this.waveManager.getNextWavePreview()),this.refreshHUD()}toggleSpeed(){this.gameSpeed=this.gameSpeed===1?2:1,this.ui.setSpeedButton(this.gameSpeed)}togglePause(){this.paused=!this.paused,this.ui.setPauseButton(this.paused)}resetCamera(){this.camera.position.copy(this.defaultCamPos),this.controls.target.copy(this.defaultCamTarget),this.controls.update()}toggleMute(){const t=this.sound.toggleMute();this.ui.setMuteButton(t)}refreshHUD(){this.ui.updateHUD({health:this.health,maxHealth:In.startingHealth,gold:this.gold,wave:this.waveManager.waveNumber,endlessMode:this.waveManager.endlessMode,score:this.score,waveActive:this.waveManager.active,selectedBuildId:this.selectedBuildId}),this.inspectedTower&&this.ui.showInspector(this.inspectedTower,this.gold)}animate(){requestAnimationFrame(()=>this.animate());const t=Math.min(this.clock.getDelta(),.05);this.controls.update();const e=this.started&&!this.paused&&!this.gameOver?t*this.gameSpeed:0;if(this.elapsedTime+=t,this.world.update(t,this.elapsedTime),e>0){this.waveManager.update(e,(n,s)=>{const o=new Qa(n,s,this.scene);this.enemies.push(o)});for(let n=this.enemies.length-1;n>=0;n--){const s=this.enemies[n],o=s.dead;if(s.update(e,this.elapsedTime,this.camera,this.enemies),!o&&s.dead){this.onEnemyKilled(s),this.enemies.splice(n,1);continue}if(s.dead){this.enemies.splice(n,1);continue}if(s.reachedEnd&&(this.health=Math.max(0,this.health-s.workshopDamage),this.sound.playWorkshopHit(),this.spawnWorldPopup(s.position,`-${s.workshopDamage} 🏠`,"#f87171"),s.destroy(),this.enemies.splice(n,1),this.refreshHUD(),this.health<=0)){this.triggerGameOver();break}}for(const n of this.towers)n.update(e,this.elapsedTime,this.enemies,{onTowerFire:(s,o,r)=>this.onTowerFire(s,o,r)});this.effects.update(e),this.checkWaveCompletion()}this.renderer.render(this.scene,this.camera)}}window.addEventListener("DOMContentLoaded",()=>{window.__game=new $m});
