import { useState, useEffect } from "react";

export default function SalesHistoryPage() {
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const res = await fetch("http://localhost:5000/sales");
        if (!res.ok) throw new Error("Failed to fetch sales");
        const data = await res.json();
const parsed = data.map(sale => ({
  ...sale,
  items: typeof sale.items === "string" ? JSON.parse(sale.items) : sale.items
}));
setSales(parsed);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, []);

  const filteredSales = sales.filter((sale) => {
    const saleDate = new Date(sale.date);
    const matchesSearch =
      sale.items?.some((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      ) ?? false;

    const inDateRange =
      (!startDate || saleDate >= new Date(startDate)) &&
      (!endDate || saleDate <= new Date(endDate + "T23:59:59"));

    return matchesSearch && inDateRange;
  });

  const exportToCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        ["Date", "Items", "Total"],
        ...filteredSales.map((sale) => [
          new Date(sale.date).toLocaleString(),
          sale.items?.map((i) => `${i.name} (${i.quantity})`).join(", ") || "",
          `₹${sale.total}`,
        ]),
      ]
        .map((row) => row.join(","))
        .join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "sales_history.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <p className="p-4">Loading sales...</p>;
  if (error) return <p className="p-4 text-red-600">Error: {error}</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">📜 Sales History</h1>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-2">
        <input
          type="text"
          placeholder="Search by product..."
          className="border p-2 rounded"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="date"
          className="border p-2 rounded"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <input
          type="date"
          className="border p-2 rounded"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
        <button
          onClick={exportToCSV}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          ⬇ Export CSV
        </button>
      </div>

      {/* Table */}
      <table className="border-collapse border w-full">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Date</th>
            <th className="border p-2">Items</th>
            <th className="border p-2">Total</th>
          </tr>
        </thead>
        <tbody>
          {filteredSales.length > 0 ? (
            filteredSales.map((sale) => (
              <tr key={sale.id}>
                <td className="border p-2">
                  {new Date(sale.date).toLocaleString()}
                </td>
                <td className="border p-2">
                  {sale.items?.map((item, i) => (
                    <span key={i}>
                      {item.name} ({item.quantity})
                      {i < sale.items.length - 1 && ", "}
                    </span>
                  ))}
                </td>
                <td className="border p-2">₹{sale.total}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td className="border p-2 text-center" colSpan="3">
                No sales found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
