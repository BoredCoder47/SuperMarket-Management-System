import { useState, useEffect } from "react";
import ProductForm from "../components/ProductForm";
import ProductTable from "../components/ProductTable";

const API_URL = "http://localhost:5000/products";

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [productToEdit, setProductToEdit] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");

  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 5;

  // fetch products from backend
  const loadProducts = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    setProducts(data);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, sortBy, sortOrder]);

  // CRUD handlers
  const handleAddProduct = async (product) => {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product)
    });
    if (res.ok) loadProducts();
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    loadProducts();
  };

  const handleEditProduct = (product) => {
    setProductToEdit(product);
  };

  const handleUpdateProduct = async (updatedProduct) => {
    await fetch(`${API_URL}/${updatedProduct.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedProduct)
    });
    setProductToEdit(null);
    loadProducts();
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (Array.isArray(data)) {
          for (const p of data) {
            await fetch(API_URL, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(p)
            });
          }
          loadProducts();
        } else {
          alert("Invalid file format");
        }
      } catch {
        alert("Error reading file");
      }
    };
    reader.readAsText(file);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(products, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "products.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  const filtered = products.filter((p) => {
    const matchesSearch = `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  let sorted = filtered;
  if (sortBy) {
    sorted = [...filtered].sort((a, b) => {
      const aRaw = a[sortBy];
      const bRaw = b[sortBy];
      const aNum = parseFloat(aRaw);
      const bNum = parseFloat(bRaw);
      const bothNumbers = !Number.isNaN(aNum) && !Number.isNaN(bNum);

      if (bothNumbers) {
        return sortOrder === "asc" ? aNum - bNum : bNum - aNum;
      }
      return sortOrder === "asc"
        ? String(aRaw ?? "").localeCompare(String(bRaw ?? ""))
        : String(bRaw ?? "").localeCompare(String(aRaw ?? ""));
    });
  }

  const totalPages = Math.max(1, Math.ceil(sorted.length / productsPerPage));
  const currentProducts = sorted.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">📦 Product Management</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <input
          type="text"
          placeholder="🔍 Search by name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg p-3 w-full shadow-sm focus:ring focus:ring-blue-200 outline-none"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border rounded-lg p-3 w-full shadow-sm focus:ring focus:ring-blue-200 outline-none"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-6">
        <label className="bg-gray-200 px-3 py-2 rounded-lg cursor-pointer hover:bg-gray-300 transition">
          📂 Import
          <input type="file" accept=".json" onChange={handleImport} className="hidden" />
        </label>
        <button onClick={handleExport} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg shadow transition">
          💾 Export Products
        </button>
      </div>

      <div className="mb-6 bg-white p-4 rounded-lg shadow-md">
        <ProductForm onAdd={handleAddProduct} onUpdate={handleUpdateProduct} productToEdit={productToEdit} />
      </div>

      <ProductTable
        products={currentProducts}
        onDelete={handleDeleteProduct}
        onEdit={handleEditProduct}
        onSort={handleSort}
        sortBy={sortBy}
        sortOrder={sortOrder}
      />

      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-gray-200 rounded-lg shadow disabled:opacity-50 hover:bg-gray-300 transition"
          >
            ⏮ Prev
          </button>
          <span className="font-medium text-gray-700">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 bg-gray-200 rounded-lg shadow disabled:opacity-50 hover:bg-gray-300 transition"
          >
            Next ⏭
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
