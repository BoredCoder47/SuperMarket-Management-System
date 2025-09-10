// backend/routes/sales.js
import express from "express";
import { pool } from "../db.js";

const router = express.Router();

// Get all sales with product details
router.get("/", async (req, res) => {
  console.log(req);

  try {
    const [rows] = await pool.query(
      `SELECT s.id, s.total, s.date, 
              JSON_ARRAYAGG(
                JSON_OBJECT(
                  'product_id', si.product_id,
                  'name', p.name,
                  'category', p.category,
                  'quantity', si.quantity,
                  'price', si.price
                )
              ) as items
       FROM sales s
       LEFT JOIN sale_items si ON s.id = si.sale_id
       LEFT JOIN products p ON si.product_id = p.id
       GROUP BY s.id
       ORDER BY s.date DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch sales", details: err.message });
  }
});

// Add new sale
router.post("/", async (req, res) => {
  console.log(req);
  const { items, total } = req.body;
  if (!items || items.length === 0) {
    return res.status(400).json({ error: "Sale must contain at least 1 item" });
  }
  if (total <= 0) {
    return res.status(400).json({ error: "Invalid total amount" });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Insert sale
    const [saleResult] = await conn.query(
      "INSERT INTO sales (total, date) VALUES (?, NOW())",
      [total]
    );
    const saleId = saleResult.insertId;

    // Process each item
    for (const item of items) {
      const [[product]] = await conn.query(
        "SELECT stock, name FROM products WHERE id=?",
        [item.id]
      );

      if (!product) {
        throw { status: 404, message: `Product ID ${item.id} not found` };
      }
      if (product.stock < item.quantity) {
        throw {
          status: 400,
          message: `Not enough stock for ${product.name} (Available: ${product.stock}, Requested: ${item.quantity})`
        };
      }

      await conn.query(
        "INSERT INTO sale_items (sale_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
        [saleId, item.id, item.quantity, item.price]
      );

      await conn.query(
        "UPDATE products SET stock = stock - ? WHERE id = ?",
        [item.quantity, item.id]
      );
      
    }

    await conn.commit();

    // Return the full sale with items
    const [[sale]] = await conn.query("SELECT * FROM sales WHERE id=?", [saleId]);
    const [saleItems] = await conn.query(
      `SELECT si.product_id, p.name, p.category, si.quantity, si.price
       FROM sale_items si
       JOIN products p ON si.product_id = p.id
       WHERE si.sale_id=?`,
      [saleId]
    );

    res.status(201).json({ ...sale, items: saleItems });
  } catch (err) {
    await conn.rollback();
    res.status(err.status || 500).json({
      error: err.message || "Failed to record sale"
    });
  } finally {
    conn.release();
  }
});

export default router;
