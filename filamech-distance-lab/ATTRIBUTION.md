# Attribution & Open-Source Licenses

Filamech Lab builds on open-source software and 3D robot designs from **Filamech** and **Three.js**.

## Filamech

- **Repository:** https://github.com/daniloc/filamech
- **Project site:** https://printmytoy.app
- **Creator:** Danilo Campos (https://pandora.associates) — © 2026 Danilo Campos

### 3D Robot Models & Designs (`glb/`)

- `glb/maintenance.glb`
- `glb/prism.glb`
- `glb/breakwater.glb`
- `glb/hero.glb`
- `glb/sleek.glb`

These articulated robot models and designs are based on **Filamech** (https://printmytoy.app) © 2026 **Danilo Campos** (https://pandora.associates), licensed under the **Creative Commons Attribution 4.0 International (CC BY 4.0)** license:

- https://creativecommons.org/licenses/by/4.0/

The `.glb` files in `glb/` are exported unmodified from `daniloc/filamech`. The lab's kit-manual visual styling is inspired by the Filamech showcase at https://printmytoy.app.

### Humanoid Motion Controller (`motion.js`)

`motion.js` (`HumanoidController`) is taken from `viewer/motion.js` in https://github.com/daniloc/filamech and is licensed under the **Apache License, Version 2.0**:

- https://www.apache.org/licenses/LICENSE-2.0
- Full license text: [`LICENSE-APACHE-2.0.txt`](LICENSE-APACHE-2.0.txt)

Logic in `motion.js` is unmodified from upstream; only an Apache 2.0 attribution header comment was added at the top of the file.

## Three.js & GLTFLoader (`vendor/`)

- `vendor/three.module.min.js`
- `vendor/GLTFLoader.js`
- `vendor/BufferGeometryUtils.js`

Licensed under the **MIT License** — see [`vendor/LICENSE`](vendor/LICENSE).
