import os
import math
from typing import List, Optional
try:
    from PIL import Image
except ImportError:
    Image = None

_openclip_model = None
_openclip_preprocess = None


def get_openclip_model():
    global _openclip_model, _openclip_preprocess
    if _openclip_model is None:
        try:
            import open_clip
            import torch
            model, _, preprocess = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')
            model.eval()
            _openclip_model = model
            _openclip_preprocess = preprocess
        except Exception:
            _openclip_model = False
            _openclip_preprocess = False
    return _openclip_model, _openclip_preprocess


def get_image_embedding(image_path: str) -> Optional[List[float]]:
    """
    Extract image embedding using OpenCLIP or PIL color-histogram visual features as fallback.
    """
    if not image_path or not os.path.exists(image_path):
        return None

    model, preprocess = get_openclip_model()
    if model and model is not False and preprocess:
        try:
            import torch
            image = preprocess(Image.open(image_path)).unsqueeze(0)
            with torch.no_grad():
                image_features = model.encode_image(image)
                image_features /= image_features.norm(dim=-1, keepdim=True)
                return image_features.cpu().numpy()[0].tolist()
        except Exception:
            pass

    # Fallback: Color Histogram + Spatial Grid Visual Feature Vector (size 192)
    try:
        img = Image.open(image_path).convert('RGB')
        img = img.resize((64, 64))
        
        # Color channels histogram
        r, g, b = img.split()
        r_hist = r.histogram()
        g_hist = g.histogram()
        b_hist = b.histogram()
        
        # Downsample histogram bins (64 bins each = 192 features)
        bins = 64
        step = 256 // bins
        
        feature_vec = []
        for h in [r_hist, g_hist, b_hist]:
            for i in range(bins):
                sub_sum = sum(h[i * step: (i + 1) * step])
                feature_vec.append(float(sub_sum))
                
        # L2 Normalize vector
        norm = math.sqrt(sum(v * v for v in feature_vec))
        if norm > 0:
            feature_vec = [v / norm for v in feature_vec]
            
        return feature_vec
    except Exception as e:
        print(f"Error extracting image embedding: {e}")
        return None
