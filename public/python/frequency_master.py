"""Frequency-domain processing with the 2D Fourier transform.

Modes:
  Fourier Spectrum        -- log magnitude spectrum with a circular guide
  Ideal Low-Pass Filter   -- keep frequencies inside the cutoff circle
  Ideal High-Pass Filter  -- keep frequencies outside the cutoff circle

The cutoff radius is measured in frequency bins from the spectrum centre,
where the zero-frequency (DC) component sits after fftshift.
"""
import numpy as np
from common import clip, gray, rgb


def _distance_grid(shape):
    """Distance of every frequency bin from the spectrum centre."""
    rows, cols = shape
    y, x = np.ogrid[:rows, :cols]
    return np.sqrt((y - rows // 2) ** 2 + (x - cols // 2) ** 2)


def process(image, settings):
    mode, radius = settings
    radius = float(radius)

    # 1. Grayscale conversion, then the 2D Fourier transform.
    spectrum = np.fft.fftshift(np.fft.fft2(gray(image.astype(np.float32))))
    distance = _distance_grid(spectrum.shape)

    if mode == "Fourier Spectrum":
        # 2. Frequency magnitude spectrum. The DC component is huge, so a
        #    log scale keeps the weaker frequencies visible.
        magnitude = np.log1p(np.abs(spectrum))
        if magnitude.max() > 0:
            magnitude = magnitude / magnitude.max() * 255
        # Circular guide: dim everything outside the cutoff circle and draw
        # the circle itself, so the radius reads directly off the spectrum.
        magnitude = np.where(distance <= radius, magnitude, magnitude * 0.3)
        magnitude[np.abs(distance - radius) <= 1] = 255
        return clip(rgb(magnitude))

    # 3. Circular frequency mask: 1 where frequencies are kept, 0 elsewhere.
    if mode == "Ideal Low-Pass Filter":
        mask = distance <= radius          # preserve low frequencies
    else:  # Ideal High-Pass Filter
        mask = distance > radius           # suppress low frequencies

    # 4. Back to the spatial domain with the inverse transform.
    filtered = np.fft.ifft2(np.fft.ifftshift(spectrum * mask)).real
    if mode == "Ideal High-Pass Filter":
        # High-pass values are centred on zero; shift to mid-gray so both
        # dark and bright details stay visible.
        filtered = filtered + 128
    return clip(rgb(filtered))
