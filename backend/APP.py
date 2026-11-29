from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
import os

app = Flask(__name__)
CORS(app)

# Load trained machine learning model
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(
    BASE_DIR, "..", "model", "churn_model.pkl"
)

model = joblib.load(MODEL_PATH)

print("ChurnGuard AI model loaded successfully!")


@app.route("/")
def home():
    return jsonify({
        "message": "ChurnGuard AI Backend is running",
        "status": "Online"
    })


@app.route("/predict", methods=["POST"])
def predict():

    try:
        data = request.get_json()

        required_fields = [
            "tenure",
            "MonthlyCharges",
            "TotalCharges",
            "Contract",
            "InternetService",
            "PaymentMethod",
            "TechSupport",
            "OnlineSecurity"
        ]

        for field in required_fields:
            if field not in data:
                return jsonify({
                    "error": f"Missing field: {field}"
                }), 400

        # Prepare customer information
        customer = pd.DataFrame([{
            "tenure": float(data["tenure"]),
            "MonthlyCharges": float(data["MonthlyCharges"]),
            "TotalCharges": float(data["TotalCharges"]),
            "Contract": data["Contract"],
            "InternetService": data["InternetService"],
            "PaymentMethod": data["PaymentMethod"],
            "TechSupport": data["TechSupport"],
            "OnlineSecurity": data["OnlineSecurity"]
        }])

        # Predict churn probability
        probability = float(
            model.predict_proba(customer)[0][1]
        )

        churn_prediction = int(
            model.predict(customer)[0]
        )

        # Determine risk level
        if probability >= 0.70:
            risk = "High"
        elif probability >= 0.40:
            risk = "Medium"
        else:
            risk = "Low"

        # Generate retention recommendations
        recommendations = []

        if customer["Contract"].iloc[0] == "Month-to-month":
            recommendations.append(
                "Offer a long-term contract with suitable benefits."
            )

        if customer["TechSupport"].iloc[0] == "No":
            recommendations.append(
                "Consider offering technical support."
            )

        if customer["OnlineSecurity"].iloc[0] == "No":
            recommendations.append(
                "Offer an online security package."
            )

        if customer["MonthlyCharges"].iloc[0] > 80:
            recommendations.append(
                "Review the customer's pricing and offer a suitable plan."
            )

        if not recommendations:
            recommendations.append(
                "Continue regular customer engagement and satisfaction monitoring."
            )

        return jsonify({
            "prediction": churn_prediction,
            "churn_probability": round(probability * 100, 2),
            "risk_level": risk,
            "recommendations": recommendations,
            "model": "Logistic Regression"
        })

    except (TypeError, ValueError) as error:
        return jsonify({"error": str(error)}), 400

    except Exception as error:
        return jsonify({"error": str(error)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)