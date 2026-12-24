# Super Battle Royale — Anime Clash upgrade

A mobile/desktop browser fighting game built with Three.js. This rebuild adds four custom procedural 3D character models with signature silhouettes, costumes, facial details and character-specific ultimate effects.

## Project structure
- `index.html` — game interface and character select
- `style.css` — responsive portrait/landscape layout and touch controls
- `src/game.js` — Three.js scene, fighters, combat and animation
- `backup/` — untouched copies of the previously uploaded v1 files

## Run / publish
Upload the contents of this ZIP to the root of your GitHub Pages repository. Keep the `src` folder intact. Enable Pages from `main` / root. Open `index.html` through GitHub Pages (not by opening the file directly) because Three.js is imported as an ES module. Internet is required for the Three.js CDN.

## Controls
Mobile: left virtual joystick to move, push up to jump, push down to crouch; right-side buttons for punch, kick, grab and super.
Keyboard: A/D or arrows move, W/up jump, S/down crouch, J punch, K kick, I grab, L super, Space block, Escape pause.

## Fighters
- Goku — Kamehameha-style energy ultimate
- Gojo Satoru — Hollow Purple-style energy ultimate
- Naruto — Rasengan-style energy ultimate
- Shinchan — comedic shockwave-style ultimate

The character meshes are procedural Three.js geometry rather than downloaded GLB models. This keeps the prototype self-contained and avoids model licensing/download dependencies, but they are stylized game-ready prototypes rather than studio-grade scanned or hand-sculpted assets.
