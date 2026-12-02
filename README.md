# Signalfall Frontier

Browser-based third-person 3D adventure-action shooter prototype.

## Run locally
Because this project uses JavaScript modules, serve the folder over HTTP:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Deploy to GitHub Pages
1. Upload the contents of this folder to the repository root.
2. In GitHub, open **Settings → Pages**.
3. Select **Deploy from a branch**, choose `main` and `/ (root)`.
4. Save and wait for deployment.

## Controls
- WASD: move
- Mouse: camera
- Left mouse: energy pulse
- Right mouse: focus shot
- Shift: sprint
- Space: jump
- E: interact (hold near objects)
- Q: Survey Blink
- X: Relay Surge (after collecting 3 cores)
- R: recharge energy
- Esc: pause

## Notes
Three.js is loaded from jsDelivr CDN. Internet access is required on first load. The game is an original playable prototype; advanced character rigging, full animation sets, navmesh pathfinding and exhaustive device QA remain future production work.
