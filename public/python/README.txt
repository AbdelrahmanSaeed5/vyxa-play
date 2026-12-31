VYXA PLAY — Python Game Collection
================================
Each of the seven game files has a prepare() (where degradation is needed)
and process(image, settings) function. Images are NumPy RGB arrays of shape
(height, width, 3), with values 0–255. common.py contains shared basic helpers.

Study order:
1. secret_signal.py — bit-plane slicing, MSB/LSB, clue embedding, quantization and reconstruction
2. color_lab.py — RGB, HSV, CMY, YIQ luminance and grayscale methods
3. histogram_hacker.py — brightness, contrast and CDF equalization
4. morphology_rescue.py — threshold and morphology
5. filter_rescue.py — noise, mean, median, Gaussian, min/max, quality metrics
6. edge_hunter.py — Sobel, Prewitt, Roberts, Laplacian and Canny
7. frequency_master.py — Fourier spectrum, ideal low-pass and high-pass filtering

Local example:
  python -m pip install -r requirements.txt
  python demo.py input.jpg result.png

On the website, runtime.py bridges the RGB calculations to the browser canvas.
Secret Signal includes synthetic evidence cases and checks the recovered clue in Python.
The site layout and video controls use React; the image algorithms use Python.
Pyodide downloads NumPy at the first game visit; images stay on your device.
