from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import torch
from torchvision import models, transforms
from torch import nn
from PIL import Image
import io

# --- 1. Model and Transform Definitions ---
# (This is the same logic as your previous backend.py)
device = "cuda" if torch.cuda.is_available() else "cpu"
class_names = ['glioma_tumor', 'meningioma_tumor', 'no_tumor', 'pituitary_tumor']

# Create the model architecture
vit_model = models.vit_b_16()
n_inputs = vit_model.heads.head.in_features
vit_model.heads.head = nn.Linear(in_features=n_inputs, out_features=len(class_names))

# Load the saved model weights
MODEL_PATH = "brain_tumor_vit_model.pth"
vit_model.load_state_dict(torch.load(MODEL_PATH, map_location=torch.device(device)))
vit_model.to(device)
vit_model.eval()

# Define image transformations
IMG_SIZE = 224
manual_transforms = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# --- 2. FastAPI App Initialization ---
app = FastAPI()

# Add CORS middleware to allow requests from your Vite frontend
origins = ["http://localhost:5173"] # Default Vite port
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 3. Prediction Endpoint ---
@app.post("/predict/")
async def predict(file: UploadFile = File(...)):
    # Read image content
    contents = await file.read()
    image = Image.open(io.BytesIO(contents))

    # Preprocess the image
    transformed_image = manual_transforms(image).unsqueeze(0).to(device)

    # Make a prediction
    with torch.inference_mode():
        pred_logits = vit_model(transformed_image)
        pred_probs = torch.softmax(pred_logits, dim=1)

    # Format the response
    pred_labels_and_probs = {class_names[i]: float(pred_probs[0][i]) for i in range(len(class_names))}
    return pred_labels_and_probs