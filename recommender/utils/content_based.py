import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Load product dataset
products = pd.read_csv("products_ready.csv")

# Combine name and category into text
products['text'] = (products['name'] + " " + products['category']).str.lower()

# TF-IDF Vectorization
tfidf = TfidfVectorizer(stop_words='english')
tfidf_matrix = tfidf.fit_transform(products['text'])

# Compute cosine similarity matrix
content_similarity = cosine_similarity(tfidf_matrix)

def recommend_similar_items(product_id, top_n=5):
    """Recommend similar items based on TF-IDF cosine similarity."""
    idx = products.index[products['product_id'] == product_id][0]
    scores = list(enumerate(content_similarity[idx]))
    scores = sorted(scores, key=lambda x: x[1], reverse=True)[1:top_n+1]
    rec_items = [products.iloc[i[0]]['name'] for i in scores]
    return rec_items
