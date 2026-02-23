import gradio as gr
import torch
from transformers import ViTModel, ViTImageProcessor
from PIL import Image
import numpy as np

# Load model once
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
processor = ViTImageProcessor.from_pretrained("google/vit-base-patch16-224")
model = ViTModel.from_pretrained("google/vit-base-patch16-224", output_attentions=True).to(device)

def tumor_heatmap(img):
    inputs = processor(images=img, return_tensors="pt").to(device)
    with torch.no_grad():
        outputs = model(**inputs, output_attentions=True)

    attn = outputs.attentions[-1].mean(dim=1)[0, 1:].reshape(14, 14).detach().cpu().numpy()
    attn = np.array(Image.fromarray((attn * 255).astype(np.uint8)).resize(img.size))
    img = np.array(img)
    blended = (0.7 * img + 0.3 * np.stack([attn]*3, axis=-1)).astype(np.uint8)
    return Image.fromarray(blended)

gr.Interface(
    fn=tumor_heatmap,
    inputs="image",
    outputs="image",
    title="🧠 Brain Tumor Visualizer",
    description="Upload an MRI image to visualize attention-based tumor regions."
).launch(share=True)  # share=True gives you a public URL
