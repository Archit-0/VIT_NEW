FROM pytorch/pytorch:2.4.0-cuda12.4-cudnn9-runtime  # Use CPU-only: pytorch/pytorch:2.4.0-cpu

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app and model
COPY api.py .
COPY brain_tumor_vit_model.pth .

# Expose port
EXPOSE 7860

# Run with Uvicorn (auto-reload off for production)
CMD ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "7860"]