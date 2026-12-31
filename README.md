# VYXA PLAY
Learn It. Play It. Transform It.

VYXA PLAY is an interactive educational gaming platform for Digital Image Processing (DIP). It contains seven games and 21 practical missions. The algorithms are Python/NumPy, executed inside the browser with the Pyodide Python WebAssembly runtime. React, TypeScript, CSS, GSAP, Three.js and Framer Motion provide the website interface, controls and animation.

**Live site:** https://vyxa-play-lab.mohamed-taha-9720.chatgpt.site

**Source version:** hosted version 7, commit `ba7ac3be0fcc7f93740844d41175c5b32669eba0`.

## Run locally (Windows, macOS or Linux)

1. Extract this ZIP to a directory. Install Node.js 22.13 or newer (Node.js 22 LTS recommended) and Python 3.10 or newer.
2. Open a terminal in the extracted `VYXA_PLAY` directory.
3. Install web dependencies:

   ```sh
   npm ci
   ```

4. Start the local development server:

   ```sh
   npm run dev
   ```

5. Open the local address printed by Vite (normally http://localhost:5173). Internet access is required the first time a game starts because Pyodide and NumPy load from a version-pinned CDN. The local server uses an in-memory SQLite database for demo accounts; guest progress uses browser local storage. Hosted accounts and data are not included.

The images, instructional videos, and all seven game modules are bundled locally in `public/`.

## Study and test the actual Python code

The game algorithms are grouped in `public/python/`:

| Game | Python file | DIP topic |
| --- | --- | --- |
| Secret Signal | secret_signal.py | Bit-plane slicing, MSB/LSB, quantization |
| Color Lab | color_lab.py | RGB, CMY, HSV and grayscale |
| Histogram Hacker | histogram_hacker.py | Brightness, contrast, histogram equalization |
| Morphology Rescue | morphology_rescue.py | Erosion, dilation, opening, closing |
| Filter Rescue | filter_rescue.py | Mean, median, Gaussian, min/max, noise and image metrics |
| Edge Hunter | edge_hunter.py | Sobel, Prewitt, Roberts, Laplacian and Canny |
| Frequency Master | frequency_master.py | Fourier spectrum, ideal low-pass and high-pass filtering |

`common.py` implements shared array and kernel helpers; `runtime.py` bridges the Python functions to browser RGBA buffers. No machine learning, deep learning, recognition or object classification libraries are used. Browser-side rendering, file selection, image decoding/resizing, navigation and XP are web UI tasks.

Install local Python dependencies and run the test suites:

```sh
python -m pip install -r public/python/requirements.txt
python python-check.py
python QA/reference_checks.py
```

Run a standalone example:

```sh
python public/python/demo.py public/hero.webp result.png
```

## Build

```sh
npm run build
```

This produces the front-end bundle in `out/` and server Worker artifacts in `dist/`. The source ZIP excludes dependencies, generated build directories, Git metadata, credentials, user data and the private hosting project identity. The hosting manifest is a local-safe stub; production deployment requires its own hosting project configuration.

## Verification

See `QA/TEST_REPORT.md` and `QA/reference_checks.py`. All 21 missions were completed on the deployed site, and 21 independent numerical reference tests passed on the downloaded production Python modules.
