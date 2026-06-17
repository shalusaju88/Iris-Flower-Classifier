import os
from flask import Flask, jsonify, render_template, request
import pandas as pd
import numpy as np
from sklearn.datasets import load_iris
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix

app = Flask(__name__)

# ─── Model Training & Initialization ──────────────────────────────────────────
def init_model():
    iris = load_iris()
    X = pd.DataFrame(iris.data, columns=iris.feature_names)
    y = iris.target
    
    # Stratified split to ensure equal representation
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    # Performance assessment
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    cm = confusion_matrix(y_test, y_pred).tolist()
    
    return model, iris, accuracy, cm, X, y

# Train the model once on startup
model, iris_data, accuracy, conf_matrix, X_full, y_full = init_model()

# ─── Front-End Routes ──────────────────────────────────────────────────────────
@app.route('/')
def home():
    """Renders the single-page application dashboard."""
    return render_template('index.html')

# ─── JSON API Routes (Back-End) ────────────────────────────────────────────────
@app.route('/api/predict', methods=['POST'])
def predict():
    """
    Accepts JSON input containing:
    {
      "sepal_length": float,
      "sepal_width": float,
      "petal_length": float,
      "petal_width": float
    }
    Returns JSON prediction results including species class and probabilities.
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No input data provided"}), 400
        
        # Extract features
        features = [
            float(data.get("sepal_length", 5.8)),
            float(data.get("sepal_width", 3.0)),
            float(data.get("petal_length", 4.3)),
            float(data.get("petal_width", 1.3))
        ]
        
        # Format for sklearn
        input_df = pd.DataFrame([features], columns=iris_data.feature_names)
        
        # Prediction
        prediction_id = int(model.predict(input_df)[0])
        probabilities = model.predict_proba(input_df)[0].tolist()
        
        species_name = iris_data.target_names[prediction_id]
        
        response = {
            "prediction": species_name,
            "prediction_id": prediction_id,
            "probabilities": {
                name: prob for name, prob in zip(iris_data.target_names, probabilities)
            }
        }
        return jsonify(response)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/metrics', methods=['GET'])
def get_metrics():
    """Returns general training metadata and test statistics."""
    return jsonify({
        "accuracy": accuracy,
        "confusion_matrix": conf_matrix,
        "feature_names": iris_data.feature_names,
        "target_names": iris_data.target_names.tolist(),
        "feature_importances": {
            name: float(imp) for name, imp in zip(iris_data.feature_names, model.feature_importances_)
        }
    })

@app.route('/api/dataset', methods=['GET'])
def get_dataset():
    """Returns a subset of the dataset samples for visual listing."""
    iris_df = pd.DataFrame(X_full, columns=iris_data.feature_names)
    iris_df["species"] = [iris_data.target_names[i] for i in y_full]
    # Return first 50 records as list of dicts
    return jsonify(iris_df.head(50).to_dict(orient="records"))

if __name__ == '__main__':
    # Running locally on port 5000
    app.run(host='127.0.0.1', port=5000, debug=True)
