from pydantic import BaseModel, Field
from ultralytics import YOLO


CROP_CLASSES = [
    "eggplant_leaf",
    "potato_leaf",
    "tomato_leaf",
    "chili_leaves",
]


DISEASE_CLASSES = [
   "Early Blight",
   "Healthy",
   "Late Blight",
   "Leaf Miner",
   "Leaf Mold",
   "Mosaic Virus",
   "Septoria",
   "Spider Mites",
   "Yellow Leaf Curl Virus",
   "Alternaria",
   "Downy Mildew",
   "Powdery Mildew",
  "Fruit Rot",
   "Melon Thrips",
   "Fruit Borer",
   "Aphids",
   "Flea Beetles",
   "Leaf Curl",
   "Anthracnose",
   "Bacterial Spot",
   "Cercospora Leaf Spot",
   "Bacterial Wilt",
   "Leaf Rust",
   "Looper"
]

class DetectionRequest(BaseModel):
    video_url: str
    storage_key:str


class DetectionResponse(BaseModel):
    success: bool
    video_duration: float = 0.0
    validated_crops: list[str] = Field(default_factory=list)
    crop_validation: dict[str, dict] = Field(default_factory=dict)
    results: list

    
class AIModels:

    def __init__(
        self,
        crop_model_path: str,
        disease_model_path: str,
    ):
        self.crop_model = YOLO(crop_model_path)
        self.disease_model = YOLO(disease_model_path)
        