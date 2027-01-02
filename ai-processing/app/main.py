from fastapi import FastAPI
import torch
import cv2
import os
import platform
from api.v1.detection import router as detection_router


print("CPU:", platform.processor())
print("CPU count:", os.cpu_count())
print("PyTorch:", torch.__version__)
print("OpenCV:", cv2.__version__)
print("PyTorch threads:", torch.get_num_threads())
print("Interop threads:", torch.get_num_interop_threads())



app = FastAPI(
    title="SIPAT AI Server",
    version="1.0.0",
)


app.include_router(
    detection_router,
    prefix="/api/v1",
)

@app.router.get("/ping")
async def healthy():
    return {"status": "ok"}
