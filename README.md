# World War 3

This repository contains **two versions** of **World War 3**:

## 1. Browser Version (`main` branch)
The live web build, served directly on GitHub Pages at **https://abdullahhaidar5-ux.github.io/ww3/**.

- Contains only the runtime web export (`index.html`, `index.pck`, `index.wasm`, `index.js`, `ww3sim.js`, `ww3bridge.js`, `ww3audio.js`), its runtime audio (`mus/st/`, `sfx/`, `vo/`), PWA/icons, and trailer (`trailer.html`).
- Nothing to install — open the link in a browser and play.

## 2. Unreal Engine 5.8 Desktop Version (`unreal` branch)
The native Windows 64-bit Unreal Engine 5.8 project (`WorldWar3.uproject`, `Source/`, `Config/`, `Build/`, `Content/`, `scripts/k9_ship.ps1`).

- Built and packaged to `C:\WW3_Build\Windows\WorldWar3.exe`, launched via the desktop shortcut **`%USERPROFILE%\Desktop\WW3.lnk`**.
- Switch to it with:
  ```bash
  git checkout unreal
  ```
