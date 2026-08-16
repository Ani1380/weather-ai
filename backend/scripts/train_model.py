from __future__ import annotations

import json
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = ROOT / "data" / "Weather data.xlsx"
ARTIFACTS = ROOT / "backend" / "artifacts"
MODEL_PATH = ARTIFACTS / "weather_model.pkl"
METADATA_PATH = ARTIFACTS / "model_metadata.json"

FEATURES = [
    "humidity",
    "pressure_mb",
    "wind_kph",
    "cloud",
    "visibility_km",
    "uv_index",
    "hour",
    "month",
]
TARGET = "temperature_celsius"


def fail(message: str):
    print(f"\nERROR: {message}\n")
    sys.exit(1)


def main():
    if not DATA_PATH.exists():
        fail(f"Dataset not found: {DATA_PATH}")

    print(f"Loading: {DATA_PATH}")
    df = pd.read_excel(DATA_PATH)

    required = {
        "last_updated_epoch",
        "temperature_celsius",
        "humidity",
        "pressure_mb",
        "wind_kph",
        "cloud",
        "visibility_km",
        "uv_index",
    }

    missing = sorted(required - set(df.columns))
    if missing:
        fail(f"Missing required columns: {missing}")

    df = df.copy()

    df["last_updated"] = pd.to_datetime(
        df["last_updated_epoch"],
        unit="s",
        errors="coerce",
    )

    df["hour"] = df["last_updated"].dt.hour
    df["month"] = df["last_updated"].dt.month

    # Only keep the columns needed by this baseline.
    # This deliberately excludes Fahrenheit/feels-like columns to avoid leakage.
    df = df.dropna(subset=FEATURES + [TARGET, "last_updated"])
    df = df.sort_values("last_updated").reset_index(drop=True)

    if len(df) < 100:
        fail(f"Only {len(df)} valid rows remain; at least 100 are recommended.")

    X = df[FEATURES]
    y = df[TARGET]

    split = int(len(df) * 0.8)
    X_train, X_test = X.iloc[:split], X.iloc[split:]
    y_train, y_test = y.iloc[:split], y.iloc[split:]

    model = LinearRegression()
    model.fit(X_train, y_train)

    pred = model.predict(X_test)

    mae = mean_absolute_error(y_test, pred)
    rmse = np.sqrt(mean_squared_error(y_test, pred))
    r2 = r2_score(y_test, pred)

    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)

    metadata = {
        "model_type": "LinearRegression",
        "target": TARGET,
        "features": FEATURES,
        "rows": int(len(df)),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "metrics": {
            "mae_celsius": round(float(mae), 4),
            "rmse_celsius": round(float(rmse), 4),
            "r2": round(float(r2), 4),
        },
    }

    METADATA_PATH.write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    print("\nTraining complete.")
    print(f"Rows       : {len(df)}")
    print(f"Train rows : {len(X_train)}")
    print(f"Test rows  : {len(X_test)}")
    print(f"MAE        : {mae:.3f} °C")
    print(f"RMSE       : {rmse:.3f} °C")
    print(f"R²         : {r2:.3f}")
    print(f"\nSaved model: {MODEL_PATH}")
    print(f"Saved meta : {METADATA_PATH}")


if __name__ == "__main__":
    main()
