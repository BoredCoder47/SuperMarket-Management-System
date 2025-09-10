import { useState, useEffect } from "react";

export default function BillingPage() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:5000/products");
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();

        // ✅ Normalize price to number
        setProducts(data.map((p) => ({ ...p, price: Number(p.price) })));
      } catch (err) {
        console.error("❌ Error fetching products:", err);
        setError("Failed to load products.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, qty) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== id));
    } else {
      setCart((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, quantity: qty } : item
        )
      );
    }
  };

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const checkout = async () => {
    if (cart.length === 0) return alert("Cart is empty!");

    const saleRecord = {
      items: cart.map((i) => ({
        id: i.id,
        name: i.name, // ✅ include name for receipt
        quantity: i.quantity,
        price: Number(i.price),
      })),
      total,
      date: new Date().toISOString(), // ✅ add date
    };

    try {
      const res = await fetch("http://localhost:5000/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saleRecord),
      });

      const savedSale = await res.json();

      if (!res.ok) throw new Error(savedSale.error || "Failed to save sale");

      // === Receipt Printing ===
      const receiptWindow = window.open("", "PRINT", "width=400,height=600");
      receiptWindow.document.write(`
        <html>
          <head>
            <title>Receipt</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 10px; }
              h2 { text-align: center; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; }
              td, th { border-bottom: 1px solid #ddd; padding: 4px; }
              th { text-align: left; }
              .total { font-weight: bold; }
              .center { text-align: center; margin-top: 15px; font-size: 0.9em; }
            </style>
          </head>
          <body>
            <h2>🛍 Supermarket Receipt</h2>
            <p><strong>Date:</strong> ${new Date(
              savedSale.date
            ).toLocaleString()}</p>
            <table>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
              </tr>
              ${savedSale.items
                .map(
                  (i) =>
                    `<tr>
                      <td>${i.name}</td>
                      <td>${i.quantity}</td>
                      <td>₹${(Number(i.price) * i.quantity).toFixed(2)}</td>
                    </tr>`
                )
                .join("")}
              <tr class="total">
                <td colspan="2">Total</td>
                <td>₹${Number(savedSale.total).toFixed(2)}</td>
              </tr>
            </table>
            <p class="center">Thank you for shopping with us! 🛒</p>
          </body>
        </html>
      `);
      receiptWindow.document.close();
      receiptWindow.focus();
      receiptWindow.print(); // ✅ don’t auto-close, let user handle it
      // =========================

      alert("✅ Sale recorded!");
      setCart([]);
    } catch (err) {
      console.error("❌ Checkout error:", err);
      alert(err.message || "Failed to record sale. Try again.");
    }
  };

  if (loading) return <p className="p-4">Loading products...</p>;
  if (error) return <p className="p-4 text-red-600">{error}</p>;

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">💳 Billing / Sales</h2>

      {/* Product List */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {products.map((p) => (
          <div key={p.id} className="border p-3 rounded shadow">
            <h3 className="font-semibold">{p.name}</h3>
            <p>₹{Number(p.price).toFixed(2)}</p>
            <button
              onClick={() => addToCart(p)}
              className="bg-green-500 text-white px-3 py-1 rounded mt-2"
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>

      {/* Cart */}
      <h3 className="text-xl font-bold mb-2">🛒 Cart</h3>
      {cart.length === 0 ? (
        <p>No items in cart</p>
      ) : (
        <div className="mb-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="flex justify-between items-center border-b py-2"
            >
              <span>{item.name}</span>
              <input
                type="number"
                value={item.quantity}
                min="1"
                className="w-16 border px-1"
                onChange={(e) => {
                  const value = parseInt(e.target.value, 10);
                  updateQuantity(
                    item.id,
                    isNaN(value) ? item.quantity : value // ✅ prevent accidental deletion
                  );
                }}
              />
              <span>₹{(Number(item.price) * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Total & Checkout */}
      <div className="flex justify-between items-center font-bold text-lg">
        <span>Total:</span>
        <span>₹{total.toFixed(2)}</span>
      </div>
      <button
        onClick={checkout}
        className="bg-blue-500 text-white px-4 py-2 rounded mt-3"
      >
        Checkout
      </button>
    </div>
  );
}
