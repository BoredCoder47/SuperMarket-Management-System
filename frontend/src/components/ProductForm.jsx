// src/components/ProductForm.jsx
import { useEffect, useState } from "react";

const initialForm = {
  name: "",
  price: "",
  stock: "",
  category: "",
};

const ProductForm = ({ onAdd, onUpdate, productToEdit }) => {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (productToEdit) {
      setForm(productToEdit);
    } else {
      setForm(initialForm);
    }
  }, [productToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name || !form.price || !form.stock) {
      alert("Please fill out all required fields.");
      return;
    }

    if (form.price < 0 || form.stock < 0) {
      alert("Price and stock must be positive.");
      return;
    }

    const newProduct = {
      ...form,
      price: parseFloat(form.price),
      stock: parseInt(form.stock),
    };

    if (productToEdit) {
      onUpdate(newProduct);
    } else {
      onAdd(newProduct);
    }

    setForm(initialForm);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap gap-2 items-center mb-4"
    >
      <input
        name="name"
        value={form.name}
        onChange={handleChange}
        placeholder="Product Name"
        className="border rounded px-2 py-1 flex-1"
      />
      <input
        name="price"
        value={form.price}
        onChange={handleChange}
        placeholder="Price (₹)"
        type="number"
        className="border rounded px-2 py-1 flex-1"
      />
      <input
        name="stock"
        value={form.stock}
        onChange={handleChange}
        placeholder="Qty"
        type="number"
        className="border rounded px-2 py-1 flex-1"
      />
      <input
        name="category"
        value={form.category}
        onChange={handleChange}
        placeholder="Category"
        className="border rounded px-2 py-1 flex-1"
      />
      <button
        type="submit"
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1 rounded"
      >
        {productToEdit ? "Update" : "Add"}
      </button>
    </form>
  );
};

export default ProductForm;
