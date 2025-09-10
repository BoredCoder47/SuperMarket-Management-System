import express from "express";
import { pool } from "../db.js";

const router = express.Router();

// Get all products
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM products");
  res.json(rows);
});

// Add product
router.post("/", async (req, res) => {
  const { name, price, stock, category } = req.body;
  const [result] = await pool.query(
    "INSERT INTO products (name, price, stock, category) VALUES (?, ?, ?, ?)",
    [name, price, stock, category]
  );
  res.status(201).json({ id: result.insertId, name, price, stock, category });
});

// Update product
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, price, stock, category } = req.body;
  await pool.query(
    "UPDATE products SET name=?, price=?, stock=?, category=? WHERE id=?",
    [name, price, stock, category, id]
  );
  res.json({ message: "Product updated" });
});

// Delete product
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM products WHERE id=?", [id]);
  res.json({ message: "Product deleted" });
});

export default router;
