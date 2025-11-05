from flask import Flask, request, jsonify
import pandas as pd
import pickle
from utils.hybrid_model import hybrid_recommend

# Initialize Flask App
app = Flask(__name__)

# ---------- Load Data ----------
# You can cache these in memory for faster API responses
products = pd.read_csv("products_ready.csv")
users = pd.read_csv("users_ready.csv")

# Try loading collaborative model
try:
    with open("svd_model.pkl", "rb") as f:
        svd_model = pickle.load(f)
except FileNotFoundError:
    svd_model = None
    print("Warning: SVD model not found. Collaborative filtering may be limited.")

# ---------- API ROUTES ----------

@app.route("/")
def home():
    return jsonify({
        "status": "running",
        "message": "Welcome to Grocery Mart Recommendation API",
        "endpoints": ["/recommend?user_id=U001&product_id=1"]
    })

@app.route("/recommend", methods=["GET"])
def recommend():
    """Main endpoint: returns hybrid recommendations for a given user & product."""
    user_id = request.args.get("user_id")
    product_id = request.args.get("product_id")

    if not user_id or not product_id:
        return jsonify({"error": "Missing user_id or product_id"}), 400

    try:
        product_id = int(product_id)
    except ValueError:
        return jsonify({"error": "Invalid product_id format"}), 400

    try:
        recs = hybrid_recommend(user_id=user_id, product_id=product_id, n=5)
        return jsonify({
            "user_id": user_id,
            "product_id": product_id,
            "recommendations": recs
        })
    except Exception as e:
        print("Error in recommendation:", e)
        return jsonify({"error": str(e)}), 500

# ---------- Run Server ----------
#http://127.0.0.1:5000/recommend?user_id=U001&product_id=1
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
