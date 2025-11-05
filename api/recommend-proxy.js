import axios from "axios";

export default async function handler(req, res) {
  const { user_id, product_id } = req.query;

  if (!user_id || !product_id) {
    return res.status(400).json({ error: "Missing user_id or product_id" });
  }

  try {
    // Flask API endpoint (update if deployed)
    const flaskURL = process.env.FLASK_API_URL || "http://127.0.0.1:5000";

    // Call Flask Recommender
    const response = await axios.get(`${flaskURL}/recommend`, {
      params: { user_id, product_id },
    });

    // Forward Flask response to frontend
    res.status(200).json(response.data);
  } catch (error) {
    console.error("Error fetching from Flask API:", error.message);
    res.status(500).json({
      error: "Failed to fetch recommendations from Flask service",
      details: error.message,
    });
  }
}
