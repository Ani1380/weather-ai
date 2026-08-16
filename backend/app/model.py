from __future__ import annotations

import json
from functools import lru_cache

import joblib

from .config import METADATA_PATH, MODEL_PATH


class ModelService:
    def __init__(self):
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Model not found at {MODEL_PATH}. Run: python scripts/train_model.py"
            )
        if not METADATA_PATH.exists():
            raise FileNotFoundError(
                f"Model metadata not found at {METADATA_PATH}. Run: python scripts/train_model.py"
            )

        self.model = joblib.load(MODEL_PATH)
        self.metadata = json.loads(METADATA_PATH.read_text(encoding="utf-8"))

    @property
    def features(self) -> list[str]:
        return self.metadata["features"]

    def predict(self, values: dict[str, float]) -> float:
        row = [[values[name] for name in self.features]]
        return float(self.model.predict(row)[0])


@lru_cache(maxsize=1)
def get_model() -> ModelService:
    return ModelService()
