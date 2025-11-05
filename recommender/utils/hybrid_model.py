from utils.content_based import recommend_similar_items
from utils.collaborative import recommend_cf
from utils.demographic import recommend_demographic
import pandas as pd

# Load product data for fallback use
products = pd.read_csv("products_ready.csv")

def hybrid_recommend(user_id, product_id, n=5, w_cb=0.4, w_cf=0.4, w_demo=0.2):
    """
    Combine Content-Based, Collaborative, and Demographic recommendations.
    Returns product IDs or fallback items if none are found.
    """
    print(f"hybrid_recommend called with user_id={user_id}, product_id={product_id}")

    try:
        # Step 1: Generate recommendations from each model
        cb_recs = recommend_similar_items(product_id, top_n=n * 2) or []
        cf_recs = recommend_cf(user_id, n * 2) or []
        demo_recs = recommend_demographic(user_id, n * 2) or []

        print(f"Content-Based: {len(cb_recs)}, CF: {len(cf_recs)}, Demo: {len(demo_recs)}")

        # Step 2: Weight and merge results
        weighted = {}
        for item in cb_recs:
            weighted[item] = weighted.get(item, 0) + w_cb
        for item in cf_recs:
            weighted[item] = weighted.get(item, 0) + w_cf
        for item in demo_recs:
            weighted[item] = weighted.get(item, 0) + w_demo

        # Step 3: Sort and pick top-N
        sorted_items = sorted(weighted.items(), key=lambda x: x[1], reverse=True)
        final_recs = [item for item, _ in sorted_items[:n]]

        # Step 4: Fallback to top-rated or popular products
        if not final_recs:
            print("No model recommendations found. Using top-rated fallback.")
            top_products = products.sort_values("rating", ascending=False).head(n)
            final_recs = top_products["product_id"].tolist()

        print(f" Returning {len(final_recs)} recommendations.")
        return final_recs

    except Exception as e:
        print(f" Error in hybrid_recommend: {e}")
        # Final failsafe fallback
        fallback = products.sample(n=min(n, len(products)))["product_id"].tolist()
        return fallback
