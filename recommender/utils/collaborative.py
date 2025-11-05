import pandas as pd
from surprise import Dataset, Reader, SVD
import pickle

# Load the dataset
interactions = pd.read_csv("interactions.csv")

reader = Reader(rating_scale=(1, 5))
data = Dataset.load_from_df(interactions[['user_id', 'product_id', 'rating']], reader)

# Train SVD model if not saved already
try:
    with open("svd_model.pkl", "rb") as f:
        model = pickle.load(f)
except FileNotFoundError:
    from surprise.model_selection import train_test_split
    trainset, _ = train_test_split(data, test_size=0.2, random_state=42)
    model = SVD()
    model.fit(trainset)
    with open("svd_model.pkl", "wb") as f:
        pickle.dump(model, f)

# Load products
products = pd.read_csv("products_ready.csv")

def recommend_cf(user_id, n=5):
    """Recommend items using collaborative filtering (SVD)."""
    all_products = products['product_id'].tolist()
    preds = [(pid, model.predict(user_id, pid).est) for pid in all_products]
    top_preds = sorted(preds, key=lambda x: x[1], reverse=True)[:n]
    return products[products['product_id'].isin([pid for pid, _ in top_preds])]['name'].tolist()
