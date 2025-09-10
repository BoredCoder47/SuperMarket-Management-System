const ProductTable = ({ products, onDelete, onEdit, onSort, sortBy, sortOrder }) => {
  const renderArrow = (field) => {
    if (sortBy !== field) return "↕";
    return sortOrder === "asc" ? "↑" : "↓";
  };
  console.log(products);
  return (
    <div className="overflow-x-auto rounded-lg shadow-md">
      <table className="w-full border-collapse bg-white text-left">
        <thead className="bg-gradient-to-r from-blue-100 to-blue-200 text-gray-800">
          <tr>
            <th
              className="p-3 cursor-pointer hover:bg-blue-300 transition"
              onClick={() => onSort("name")}
            >
              Name {renderArrow("name")}
            </th>
            <th
              className="p-3 cursor-pointer hover:bg-blue-300 transition"
              onClick={() => onSort("price")}
            >
              Price {renderArrow("price")}
            </th>
            <th
              className="p-3 cursor-pointer hover:bg-blue-300 transition"
              onClick={() => onSort("stock")}
            >
              stock {renderArrow("stock")}
            </th>
            <th
              className="p-3 cursor-pointer hover:bg-blue-300 transition"
              onClick={() => onSort("category")}
            >
              Category {renderArrow("category")}
            </th>
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan="5" className="p-4 text-center text-gray-500">
                No products available.
              </td>
            </tr>
          ) : (
            products.map((p) => (
              <tr
                key={p.id}
                className={`border-t transition hover:bg-gray-50 ${
                  p.stock < 5 ? "bg-red-50" : ""
                }`}
              >
                <td className="p-3 font-medium text-gray-800">{p.name}</td>
                <td className="p-3 text-gray-700">₹{Number(p.price).toFixed(2)}
</td>
                <td
                  className={`p-3 font-semibold ${
                    p.stock < 5 ? "text-red-600" : "text-gray-700"
                  }`}
                >
                  {p.stock}
                </td>
                <td className="p-3 text-gray-700">{p.category}</td>
                <td className="p-3 space-x-2">
                  <button
                    onClick={() => onEdit(p)}
                    className="bg-yellow-400 hover:bg-yellow-500 text-black px-3 py-1 rounded shadow transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(p.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded shadow transition"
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
};

export default ProductTable;
