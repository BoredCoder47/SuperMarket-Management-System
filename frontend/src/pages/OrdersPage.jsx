// src/pages/OrdersPage.jsx
import { useState, useEffect } from "react";

const statusColors = {
  Pending: "bg-yellow-200 text-yellow-800",
  Completed: "bg-green-200 text-green-800",
  Cancelled: "bg-red-200 text-red-800",
}; 

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState({
    customer: "",
    product: "",
    quantity: "",
    status: "Pending",
  });

  useEffect(() => {
    const savedOrders = JSON.parse(localStorage.getItem("orders")) || [];
    setOrders(savedOrders);
  }, []);

  useEffect(() => {
    localStorage.setItem("orders", JSON.stringify(orders));
  }, [orders]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customer || !form.product || !form.quantity) {
      alert("Please fill out all fields.");
      return;
    }

    const newOrder = {
      id: Date.now(),
      ...form,
      quantity: parseInt(form.quantity),
      date: new Date().toISOString(),
    };

    setOrders([newOrder, ...orders]);
    setForm({ customer: "", product: "", quantity: "", status: "Pending" });
  };

  const filteredOrders =
    filter === "All"
      ? orders
      : orders.filter((order) => order.status === filter);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">📦 Orders / Sales Tracking</h1>

      {/* Add Order Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-md rounded-lg p-4 mb-6 flex flex-wrap gap-4"
      >
        <input
          type="text"
          name="customer"
          placeholder="Customer Name"
          value={form.customer}
          onChange={handleChange}
          className="border rounded p-2 flex-1"
        />
        <input
          type="text"
          name="product"
          placeholder="Product"
          value={form.product}
          onChange={handleChange}
          className="border rounded p-2 flex-1"
        />
        <input
          type="number"
          name="quantity"
          placeholder="Quantity"
          value={form.quantity}
          onChange={handleChange}
          className="border rounded p-2 w-24"
        />
        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className="border rounded p-2"
        >
          <option>Pending</option>
          <option>Completed</option>
          <option>Cancelled</option>
        </select>
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add Order
        </button>
      </form>

      {/* Filter */}
      <div className="mb-4">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded p-2"
        >
          <option>All</option>
          <option>Pending</option>
          <option>Completed</option>
          <option>Cancelled</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto bg-white shadow-md rounded-lg">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Customer</th>
              <th className="p-3 text-left">Product</th>
              <th className="p-3 text-left">Quantity</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-4 text-center text-gray-500">
                  No orders found.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr key={order.id} className="border-t">
                  <td className="p-3">{order.customer}</td>
                  <td className="p-3">{order.product}</td>
                  <td className="p-3">{order.quantity}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        statusColors[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="p-3">{formatDate(order.date)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
