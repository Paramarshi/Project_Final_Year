# Grocery Mart — Hybrid Recommendation System

This project integrates a Node.js + Flask hybrid recommendation system for an e-commerce website.

## Structure
- **/public** → Frontend UI  
- **/api** → Node.js APIs & Flask proxy  
- **/recommender** → Flask ML backend  
- **/database** → PostgreSQL setup  

## Run Locally
```bash
# Terminal 1 — Flask Backend
cd recommender
python app.py

# Terminal 2 — Node Frontend
npm run dev
