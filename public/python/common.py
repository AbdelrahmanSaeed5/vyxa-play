"""Shared DIP helpers. Each game contains its own processing algorithm."""
import numpy as np
def clip(image):
    return np.clip(np.rint(image), 0, 255).astype(np.uint8)
def gray(rgb):
    return rgb @ np.array([.299, .587, .114], dtype=np.float32)
def windows(image, size):
    r = size // 2
    pads = [(r,r),(r,r)] + ([(0,0)] if image.ndim == 3 else [])
    padded = np.pad(image, pads, mode='edge')
    return np.lib.stride_tricks.sliding_window_view(padded, (size,size), axis=(0,1))
def convolve(image, kernel):
    return np.einsum('...ij,ij->...', windows(image,len(kernel)),kernel,optimize=False)
def gaussian(image, size):
    axis = np.arange(size) - size//2
    k = np.exp(-(axis[:,None]**2+axis[None,:]**2)/(2*(size/4)**2))
    return convolve(image,k/k.sum())
def rgb(gray_image):
    return np.repeat(gray_image[...,None],3,axis=2)
