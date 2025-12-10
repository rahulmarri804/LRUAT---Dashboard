from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Dict, Any
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import joblib
import os

app = FastAPI(title="LRUAT Model API", version="1.0")


ART_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(ART_DIR, exist_ok=True)
MODEL_PATH = os.path.join(ART_DIR, "if_model.joblib")
BG_PATH = os.path.join(ART_DIR, "background.npy")
SCALER_PATH = os.path.join(ART_DIR, "scaler.joblib")


FEATS = ["amount", "hour", "dow", "amount_z"]

try:
    import shap  
    HAS_SHAP = True
except Exception:
    HAS_SHAP = False

class TrainBody(BaseModel):
    X: List[Dict[str, float]]

class ScoreBody(BaseModel):
    X: List[Dict[str, float]]

def dicts_to_matrix(dicts: List[Dict[str, float]]) -> np.ndarray:
    if not dicts:
        return np.zeros((0, len(FEATS)))
    X = np.array([[float(d.get(k, 0.0)) for k in FEATS] for d in dicts], dtype=float)
    return X

def load_model() -> IsolationForest | None:
    if os.path.exists(MODEL_PATH):
        return joblib.load(MODEL_PATH)
    return None

def load_scaler() -> StandardScaler | None:
    if os.path.exists(SCALER_PATH):
        return joblib.load(SCALER_PATH)
    return None

def load_background(X_fallback: np.ndarray | None = None) -> np.ndarray:
    if os.path.exists(BG_PATH):
        return np.load(BG_PATH)
    if X_fallback is not None and len(X_fallback) > 0:
        
        n = min(len(X_fallback), 64)
        return X_fallback[:n]
        
    return np.zeros((8, len(FEATS)), dtype=float)

def normalize_anomaly(raw: np.ndarray) -> np.ndarray:
    z = -raw    
    return 1.0 / (1.0 + np.exp(-z))

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/train")
def train(body: TrainBody):
    X = dicts_to_matrix(body.X)
    if len(X) == 0:
        return {"ok": False, "error": "Empty training set."}

    scaler = StandardScaler()
    Xs = scaler.fit_transform(X)

    model = IsolationForest(
        n_estimators=200,
        contamination="auto",
        random_state=42,
        n_jobs=-1,
        verbose=0,
    ).fit(Xs)

    joblib.dump(model, MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)
    bg = Xs[: min(len(Xs), 64)]
    np.save(BG_PATH, bg)

    return {"ok": True, "n": int(len(X))}

@app.post("/score")
def score(body: ScoreBody):
    X = dicts_to_matrix(body.X)
    if len(X) == 0:
        return {"scores": [], "explanations": []}

    model = load_model()
    scaler = load_scaler()

    if model is None or scaler is None:
        z = X[:, FEATS.index("amount_z")]
        nz = np.nan_to_num(z, nan=0.0)
        scores = (1.0 / (1.0 + np.exp(-nz))).tolist()
        explanations = []
        for i in range(len(X)):
            explanations.append([
                {"feature": "amount_z", "value": float(X[i, FEATS.index("amount_z")]), "contribution": float(nz[i])},
                {"feature": "amount", "value": float(X[i, 0]), "contribution": 0.0},
                {"feature": "hour", "value": float(X[i, 1]), "contribution": 0.0},
                {"feature": "dow", "value": float(X[i, 2]), "contribution": 0.0},
            ])
        return {"scores": scores, "explanations": explanations}

    Xs = scaler.transform(X)
    raw = model.score_samples(Xs)  
    scores = normalize_anomaly(raw).tolist()
    explanations: list[list[dict[str, Any]]] = []

    if HAS_SHAP:
        try:
            bg = load_background(Xs)
            def f(Z):
                r = model.score_samples(Z)
                return normalize_anomaly(r)

            explainer = shap.KernelExplainer(f, bg)
            shap_vals = explainer.shap_values(Xs, nsamples=50)
            for i in range(len(X)):
                pair = []
                for j, feat in enumerate(FEATS):
                    pair.append({
                        "feature": feat,
                        "value": float(X[i, j]),
                        "contribution": float(shap_vals[i, j]),
                    })
                pair.sort(key=lambda d: abs(d["contribution"]), reverse=True)
                explanations.append(pair)
        except Exception:
            zs = np.nan_to_num(Xs, nan=0.0)
            for i in range(len(X)):
                absvals = np.abs(zs[i, :])
                total = absvals.sum() if absvals.sum() != 0 else 1.0
                pair = []
                for j, feat in enumerate(FEATS):
                    c = float(absvals[j] / total)
                    pair.append({"feature": feat, "value": float(X[i, j]), "contribution": c})
                pair.sort(key=lambda d: abs(d["contribution"]), reverse=True)
                explanations.append(pair)
    else:
        zs = np.nan_to_num(Xs, nan=0.0)
        for i in range(len(X)):
            absvals = np.abs(zs[i, :])
            total = absvals.sum() if absvals.sum() != 0 else 1.0
            pair = []
            for j, feat in enumerate(FEATS):
                c = float(absvals[j] / total)
                pair.append({"feature": feat, "value": float(X[i, j]), "contribution": c})
            pair.sort(key=lambda d: abs(d["contribution"]), reverse=True)
            explanations.append(pair)

    return {"scores": scores, "explanations": explanations}
