# VOID RUNNER — GitHub Pages Edition

A browser-based 3D neon tunnel runner made with Three.js. No Unity build or server is required.

## Files
- `index.html` — game shell and HUD
- `style.css` — neon UI and responsive layout
- `game.js` — 3D tunnel, portal, obstacles, steering and boost
- `bgm.m4a` — add your own music file here

## Add your music
Copy your audio file into this folder and name it exactly `bgm.m4a`.
The game requests playback after the player presses START RACE because browsers generally block autoplay with sound before user interaction.

## Publish at https://USERNAME.github.io/game/
1. Create a GitHub repository named `game`.
2. Upload all files from this folder to the repository root, including `bgm.m4a`.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main`, folder `/ (root)`, then Save.
6. Wait for deployment. Your site will be `https://USERNAME.github.io/game/`.

GitHub Pages serves static HTML/CSS/JS/audio. This project loads Three.js from jsDelivr, so the first visit needs an internet connection.

## Controls
- Left / Right arrows or A / D: steer around the tunnel
- Hold Space: boost
- Mobile: use left/right and boost controls

This is a visual/gameplay starter inspired by the supplied reference, not an exact asset-for-asset copy of the reel. The tunnel and hazards are generated in code.
