import React, { useState, useEffect } from "react";

export default function CategoriesPage() {
  const LOCAL_STORAGE_KEY = "categories";

  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Load categories from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];
    setCategories(saved);
  }, []);

  // Save to localStorage whenever categories change
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(categories));
  }, [categories]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
  };

  const addCategory = () => {
    if (!name.trim()) {
      alert("Category name is required");
      return;
    }
    if (categories.some(cat => cat.name.toLowerCase() === name.toLowerCase())) {
      alert("Category already exists");
      return;
    }
    setCategories([...categories, { id: Date.now(), name, description }]);
    resetForm();
  };

  const updateCategory = () => {
    if (!name.trim()) {
      alert("Category name is required");
      return;
    }
    setCategories(categories.map(cat =>
      cat.id === editingId ? { ...cat, name, description } : cat
    ));
    resetForm();
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description);
  };

  const deleteCategory = (id) => {
    if (window.confirm("Delete this category?")) {
      setCategories(categories.filter(cat => cat.id !== id));
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Categories</h1>

      {/* Form */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border px-2 py-1 rounded w-48"
        />
        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border px-2 py-1 rounded w-64"
        />
        {editingId ? (
          <>
            <button
              onClick={updateCategory}
              className="bg-blue-500 text-white px-3 py-1 rounded"
            >
              Update
            </button>
            <button
              onClick={resetForm}
              className="bg-gray-500 text-white px-3 py-1 rounded"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            onClick={addCategory}
            className="bg-green-500 text-white px-3 py-1 rounded"
          >
            Add
          </button>
        )}
      </div>

      {/* Table */}
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th className="border px-2 py-1">Name</th>
            <th className="border px-2 py-1">Description</th>
            <th className="border px-2 py-1">Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.length === 0 ? (
            <tr>
              <td colSpan="3" className="text-center p-4 text-gray-500">
                No categories added yet.
              </td>
            </tr>
          ) : (
            categories.map(cat => (
              <tr key={cat.id}>
                <td className="border px-2 py-1">{cat.name}</td>
                <td className="border px-2 py-1">{cat.description}</td>
                <td className="border px-2 py-1 flex gap-2">
                  <button
                    onClick={() => startEdit(cat)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteCategory(cat.id)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
