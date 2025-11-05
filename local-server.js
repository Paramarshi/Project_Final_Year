// local-server.js
import express from "express";
import cors from "cors";
import path from "path";
import fetch from "node-fetch";
import pkg from "pg";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

const { Pool } = pkg;
dotenv.config({ path: ".env.local" });

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Environment Debug
console.log("Environment check:");
console.log("- DATABASE_URL exists:", !!process.env.DATABASE_URL);
console.log("- POSTGRES_URL exists:", !!process.env.POSTGRES_URL);
console.log("- CLERK_PUBLISHABLE_KEY exists:", !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL,
  ssl: false, // Disable SSL for local PostgreSQL
});


pool.connect((err, client, release) => {
  if (err) {
    console.error("Database connection failed:", err.message);
  } else {
    console.log("Database connected successfully");
    release();
  }
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Grocery Mart API running successfully",
    timestamp: new Date().toISOString(),
  });
});

// Config endpoint
app.get("/api/config", (req, res) => {
  res.json({
    CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "",
    CLERK_FRONTEND_API: process.env.NEXT_PUBLIC_CLERK_FRONTEND_API || "",
  });
});

// Sample Products
app.get("/api/products", (req, res) => {
  const products = [
    { id: 1, name: "Fresh Apples", image: "https://images.unsplash.com/photo-1579613832125-5d34a13ffe2a", category: "Fruits", variants: [{ unit: "500 g", price: 75 }, { unit: "1 kg", price: 150 }] },
    { id: 2, name: "Ripe Bananas", image: "https://images.unsplash.com/photo-1528825871115-3581a5387919", category: "Fruits", variants: [{ unit: "6 pcs", price: 30 }, { unit: "1 dozen", price: 50 }] },
    { id: 3, name: "Tomatoes", image: "https://cdn.zeptonow.com/production/cms/product_variant/04a3037a-04a3-47f3-9db4-23ae268177aa.jpeg", category: "Vegetables", variants: [{ unit: "250 g", price: 24 }, { unit: "500 g", price: 42 }] },
    { id: 4, name: "Organic Milk", image: "https://images.unsplash.com/photo-1559598467-f8b76c8155d0", category: "Dairy", variants: [{ unit: "500 ml", price: 25 }, { unit: "1 litre", price: 48 }] },
    { id: 5, name: "Whole Wheat Bread", image: "https://cdn.zeptonow.com/production/cms/product_variant/68de0f15-ba46-4a79-95ec-0e2a33ce9dcc.jpeg", category: "Bakery", variants: [{ unit: "1 loaf", price: 45 }] },
  ];
  res.json(products);
});

// Orders
let mockOrders = [];
let orderIdCounter = 1;

app.get("/api/orders/user/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const result = await pool.query("SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC", [userId]);
    const orders = result.rows.map((order) => ({
      id: order.id,
      userId: order.user_id,
      items: order.items,
      totalAmount: order.total_amount,
      status: order.status,
      paymentMethod: order.payment_method,
      orderDate: order.created_at,
    }));
    res.json(orders);
  } catch (error) {
    console.error("Database error:", error.message);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

app.post("/api/orders", async (req, res) => {
  const { userId, items, total, paymentMethod = "COD", paymentId, deliveryAddress } = req.body;
  const orderTotal = total;

  if (!items || !Array.isArray(items) || items.length === 0)
    return res.status(400).json({ error: "Items are required" });

  try {
    const result = await pool.query(
      `INSERT INTO orders (user_id, items, total_amount, payment_method, payment_id, delivery_address) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [userId || "guest-user", JSON.stringify(items), orderTotal, paymentMethod, paymentId, JSON.stringify(deliveryAddress)]
    );

    const newOrder = result.rows[0];
    res.status(201).json({ success: true, order: newOrder });
  } catch (error) {
    console.error("DB error:", error.message);
    const newOrder = { id: orderIdCounter++, userId, items, totalAmount: orderTotal, status: "pending" };
    mockOrders.push(newOrder);
    res.status(201).json({ success: true, order: newOrder });
  }
});

// Payment Verification (mock)
app.post("/api/payment-verify", (req, res) => {
  res.json({ success: true, message: "Payment verified (development mode)" });
});

// Users
let mockUsers = {};

app.post("/api/users", (req, res) => {
  const { userId, name, email, address } = req.body;
  if (!userId) return res.status(400).json({ error: "User ID is required" });
  const user = { id: Date.now(), userId, name, email, address, createdAt: new Date().toISOString() };
  mockUsers[userId] = user;
  res.json(user);
});

// Flask ML Integration (Hybrid Recommendation)
app.get("/api/recommend-proxy", async (req, res) => {
  try {
    const response = await fetch("http://127.0.0.1:5000/recommend");
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("Error fetching recommendation:", error.message);
    res.status(500).json({ error: "Failed to fetch recommendations from Flask" });
  }
});

// Serve Frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Start Server
app.listen(PORT, () => {
  console.log(`Grocery Mart running at http://localhost:${PORT}`);
  console.log(`Flask Recommendation Proxy: /api/recommend-proxy`);
  console.log(`Health Check: /api/health`);
});

export default app;
