import pandas as pd

# Load users and products
users = pd.read_csv("users_ready.csv")
products = pd.read_csv("products_ready.csv")

def recommend_demographic(user_id, n=5):
    """Recommend products based on user's preferred category."""
    try:
        user_cat = users.loc[users['user_id'] == user_id, 'preferred_category'].values[0]
        category_products = products[products['category'] == user_cat]
        if len(category_products) == 0:
            return []
        recs = category_products.sample(min(n, len(category_products)), replace=True)
        return recs['name'].tolist()
    except IndexError:
        return ["User not found"]
