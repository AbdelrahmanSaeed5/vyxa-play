"""Local example: python demo.py input.jpg result.png"""
import sys
from PIL import Image, ImageOps
import numpy as np
from secret_signal import prepare, plane, clue
if __name__ == '__main__':
    a=np.array(ImageOps.fit(Image.open(sys.argv[1]).convert('RGB'),(256,256)))
    bit, _ = clue(0, 0)
    result=plane(prepare(a, 0, 0), bit)
    Image.fromarray(result).save(sys.argv[2])
