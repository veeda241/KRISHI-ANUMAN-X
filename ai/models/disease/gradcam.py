"""
AgriPulse AI — Grad-CAM Explainability Module
Generates heatmap overlays showing WHY the AI detected a disease.
"See the evidence, not just the verdict."
"""
import os
import io
import base64
import numpy as np
from PIL import Image

try:
    import torch
    import torch.nn.functional as F
    HAS_TORCH = True
except ImportError:
    HAS_TORCH = False


class GradCAM:
    """Generate Grad-CAM heatmaps for CNN disease detection model."""

    def __init__(self, model, target_layer=None):
        self.model = model
        self.gradients = None
        self.activations = None
        self.target_layer = target_layer

        if model is not None and HAS_TORCH:
            self._register_hooks()

    def _register_hooks(self):
        """Register forward/backward hooks on the last convolutional layer."""
        # Find last conv layer if not specified
        target = self.target_layer
        if target is None:
            for name, module in self.model.named_modules():
                if isinstance(module, torch.nn.Conv2d):
                    target = module

        if target is None:
            return

        def forward_hook(module, input, output):
            self.activations = output.detach()

        def backward_hook(module, grad_input, grad_output):
            self.gradients = grad_output[0].detach()

        target.register_forward_hook(forward_hook)
        target.register_full_backward_hook(backward_hook)

    def generate(self, input_tensor, class_idx=None):
        """
        Generate Grad-CAM heatmap.
        Returns: numpy array (H, W) with values 0-1
        """
        if not HAS_TORCH or self.model is None:
            return None

        self.model.eval()

        # Forward pass
        output = self.model(input_tensor)

        if class_idx is None:
            class_idx = output.argmax(dim=1).item()

        # Backward pass
        self.model.zero_grad()
        target = output[0, class_idx]
        target.backward()

        if self.gradients is None or self.activations is None:
            return None

        # Compute weights: Global Average Pooling of gradients
        weights = self.gradients.mean(dim=[2, 3], keepdim=True)  # (1, C, 1, 1)

        # Weighted combination of activations
        cam = (weights * self.activations).sum(dim=1, keepdim=True)  # (1, 1, H, W)
        cam = F.relu(cam)  # Only positive contributions

        # Normalize to 0-1
        cam = cam.squeeze().cpu().numpy()
        if cam.max() > 0:
            cam = cam / cam.max()

        return cam


def generate_heatmap_overlay(original_image_path, cam_array, alpha=0.5):
    """
    Overlay Grad-CAM heatmap on the original image.
    Returns: base64-encoded PNG string.
    """
    from PIL import Image
    import numpy as np

    original = Image.open(original_image_path).convert('RGB')
    orig_w, orig_h = original.size

    if cam_array is not None:
        # Resize CAM to match original image
        cam_resized = np.array(
            Image.fromarray((cam_array * 255).astype(np.uint8)).resize((orig_w, orig_h), Image.BILINEAR)
        ).astype(np.float32) / 255.0

        # Create colormap (blue→green→yellow→red)
        heatmap = np.zeros((orig_h, orig_w, 3), dtype=np.float32)
        heatmap[:, :, 0] = np.clip(cam_resized * 2, 0, 1)              # Red channel
        heatmap[:, :, 1] = np.clip(2 * cam_resized - 0.5, 0, 1) * 0.8  # Green
        heatmap[:, :, 2] = np.clip(1 - cam_resized * 3, 0, 1) * 0.3    # Blue

        heatmap = (heatmap * 255).astype(np.uint8)
        heatmap_img = Image.fromarray(heatmap)

        # Blend
        original_np = np.array(original).astype(np.float32)
        heatmap_np = np.array(heatmap_img).astype(np.float32)
        blended = ((1 - alpha) * original_np + alpha * heatmap_np).astype(np.uint8)
        result = Image.fromarray(blended)
    else:
        result = original

    # Encode to base64
    buffer = io.BytesIO()
    result.save(buffer, format='PNG', quality=85)
    buffer.seek(0)
    return base64.b64encode(buffer.read()).decode('utf-8')


def generate_simulated_heatmap(image_path):
    """
    Generate a simulated Grad-CAM heatmap when torch is not available or model isn't loaded.
    Uses edge detection as a proxy for 'areas of interest'.
    """
    original = Image.open(image_path).convert('RGB')
    orig_w, orig_h = original.size
    img_np = np.array(original).astype(np.float32)

    # Simple edge-based saliency as heatmap proxy
    gray = np.mean(img_np, axis=2)

    # Compute gradients (simple Sobel-like)
    dx = np.abs(np.diff(gray, axis=1, prepend=gray[:, :1]))
    dy = np.abs(np.diff(gray, axis=0, prepend=gray[:1, :]))
    edges = np.sqrt(dx**2 + dy**2)

    # Add color variation saliency (detect discolored areas — likely diseased)
    r, g, b = img_np[:, :, 0], img_np[:, :, 1], img_np[:, :, 2]
    # Areas where red/brown dominates over green (common in leaf diseases)
    disease_signal = np.clip((r - g) / (r + g + 1e-5), 0, 1) * 200
    # Areas with unusual yellow/brown tones
    yellow_signal = np.clip((r + g - 2 * b) / (r + g + b + 1e-5), 0, 1) * 150

    # Combine signals
    saliency = edges * 0.3 + disease_signal * 0.4 + yellow_signal * 0.3

    # Gaussian-like smoothing (simple averaging)
    kernel_size = max(orig_h, orig_w) // 30
    if kernel_size > 1:
        from PIL import ImageFilter
        saliency_img = Image.fromarray(saliency.astype(np.uint8))
        saliency_img = saliency_img.filter(ImageFilter.GaussianBlur(radius=kernel_size))
        saliency = np.array(saliency_img).astype(np.float32)

    # Normalize
    if saliency.max() > 0:
        saliency = saliency / saliency.max()

    return generate_heatmap_overlay(image_path, saliency, alpha=0.45)
