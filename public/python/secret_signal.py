"""Secret Signal: practice bit-plane slicing and bit-depth reduction.

The clues are synthetic, deliberately embedded in one bit plane of a photo.
All image transformations and answer validation are performed here in Python.
Bit numbering is zero-based: bit 0 = LSB and bit 7 = MSB.
"""
import numpy as np
from common import clip, gray, rgb

# Simple 5 × 7 bitmap characters, suitable for a binary evidence image.
FONT = {
    '7': ['11111','00001','00010','00100','01000','01000','01000'],
    'X': ['10001','10001','01010','00100','01010','10001','10001'],
    'K': ['10001','10010','10100','11000','10100','10010','10001'],
    'N': ['10001','11001','10101','10011','10001','10001','10001'],
    'O': ['01110','10001','10001','10001','10001','10001','01110'],
    'V': ['10001','10001','10001','10001','10001','01010','00100'],
    'A': ['01110','10001','10001','11111','10001','10001','10001'],
    'E': ['11111','10000','10000','11110','10000','10000','11111'],
    'C': ['01111','10000','10000','10000','10000','10000','01111'],
    'H': ['10001','10001','10001','11111','10001','10001','10001'],
    'Y': ['10001','10001','01010','00100','00100','00100','00100'],
}
# Third case is reserved for the video/tutorial, not the scored missions.
SYMBOL_CASES = [(3, '7'), (4, 'X'), (5, 'K')]
MESSAGE_CASES = [(0, 'NOVA'), (0, 'ECHO'), (0, 'VYXA')]

def clue(level, case):
    if level == 0:
        return SYMBOL_CASES[case % 3]
    return MESSAGE_CASES[case % 3]

def glyph_mask(text, shape):
    """Turn bitmap glyphs into a centered, readable binary mask."""
    columns = 6*len(text)-1
    mask = np.zeros((7, columns), dtype=np.uint8)
    for i, letter in enumerate(text):
        mask[:, 6*i:6*i+5] = np.array([[int(pixel) for pixel in row] for row in FONT[letter]])
    height, width = shape
    scale = max(1, min(height//10, width//(columns+4)))
    mask = np.repeat(np.repeat(mask, scale, axis=0), scale, axis=1)
    result = np.zeros(shape, dtype=np.uint8)
    y = (height-mask.shape[0])//2
    x = (width-mask.shape[1])//2
    result[y:y+mask.shape[0], x:x+mask.shape[1]] = mask
    return result

def plane(image, bit):
    """Extract bit k: ((pixel >> k) & 1) × 255."""
    g = clip(gray(image))
    return rgb(((g >> int(bit)) & 1) * np.uint8(255))

def prepare(image, level=0, case=2):
    """Replace only the selected bit plane; all other seven bits survive."""
    g = clip(gray(image))
    if level < 2:
        bit, text = clue(level, case)
        mask = glyph_mask(text, g.shape)
        # Clear the chosen bit, then write the mask into that same bit.
        g = (g & np.uint8(255 ^ (1 << bit))) | (mask << bit)
    return rgb(g)

def reconstruct(image, mask):
    """Keep chosen bit planes; reconstruct their weighted sum."""
    g = clip(gray(image))
    return rgb(g & np.uint8(int(mask) & 255))

def process(image, settings):
    """Study-mode control: slice a single bit or retain the highest n bits."""
    mode, bit, depth = settings
    if mode == 'Bit-plane slicing':
        return plane(image, bit)
    depth = max(1, min(8, int(depth)))
    return reconstruct(image, (255 << (8-depth)) & 255)

def quality(image, mask):
    """Return retained bits, maximum possible levels, unique levels, MSE, PSNR."""
    mask = int(mask) & 255
    source = clip(gray(image)).astype(np.float32)
    result = reconstruct(image, mask)[...,0].astype(np.float32)
    bits = mask.bit_count()
    mse = float(np.mean((source-result)**2))
    psnr = float(10*np.log10(255**2/mse)) if mse > 0 else 99.0
    return [bits, 2**bits, int(np.unique(result).size), mse, psnr]

def inspect_pixel(image, x, y):
    """Read the intensity and its eight binary digits from the actual image."""
    g = int(clip(gray(image))[int(y), int(x)])
    return [g, format(g, '08b')]

def validate(level, case, bit, answer, mask):
    if level < 2:
        expected_bit, expected_text = clue(level, case)
        if int(bit) != expected_bit:
            return [False, 'Wrong bit plane. Scan other layers for a coherent signal.']
        if answer.strip().upper() != expected_text:
            return [False, 'The correct plane is selected. Read the extracted symbol or code and try again.']
        return [True, 'Signal decoded. The clue was stored in bit '+str(expected_bit)+'.']
    mask = int(mask) & 255
    if mask.bit_count() != 4:
        return [False, 'Your evidence budget requires exactly four bit planes (16 possible intensity levels).']
    if mask != 240:
        return [False, 'The budget is met, but low-order bits contribute less intensity detail. Keep the four most significant bits.']
    return [True, 'Evidence restored. Bits 7, 6, 5 and 4 retain the most intensity information within the budget.']

def hint(level, case, number):
    if level == 2:
        return ['The weights are powers of two. High-order bits contribute more to brightness.',
                'Use exactly four bits. Compare MSE for different selections.',
                'Keep bits 7, 6, 5 and 4.'][number-1]
    bit, _ = clue(level, case)
    return ['A real clue has clean shapes instead of the photo texture.',
            'The hidden data is in a '+('low-order' if bit < 4 else 'middle-order')+' bit.',
            'Inspect bit '+str(bit)+' and read the extracted clue.'][number-1]
