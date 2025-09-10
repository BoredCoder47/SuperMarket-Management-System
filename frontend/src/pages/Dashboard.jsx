import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, salesRes] = await Promise.all([
          fetch("http://localhost:5000/products"),
          fetch("http://localhost:5000/sales"),
        ]);

        if (!prodRes.ok || !salesRes.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const productsData = await prodRes.json();
        const salesData = await salesRes.json();

        setProducts(productsData);
        setSales(salesData);
      } catch (err) {
        console.error("❌ Dashboard fetch error:", err);
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Today's date in YYYY-MM-DD
  const today = new Date().toISOString().split("T")[0];

  const todaysSales = sales.filter((sale) => {
    const saleDate = sale.date ? sale.date.split("T")[0] : "";
    return saleDate === today;
  });

  const totalSalesAmount = todaysSales.reduce(
    (sum, sale) => sum + Number(sale.total || 0),
    0
  );
  const totalTransactions = todaysSales.length;
  const lowStockCount = products.filter((p) => Number(p.stock) <= 5).length;

  const statCards = [
    {
      title: "Today's Sales",
      value: `₹${totalSalesAmount.toFixed(2)}`,
      color: "bg-blue-100",
    },
    { title: "Transactions", value: totalTransactions, color: "bg-green-100" },
    {
      title: "Products in Stock",
      value: products.length,
      color: "bg-yellow-100",
    },
    {
      title: "Low Stock Items",
      value: lowStockCount,
      color: "bg-red-100",
    },
  ];

  const quickLinks = [
    {
      text: "Manage Products",
      to: "/products",
      color: "bg-blue-500 hover:bg-blue-600",
    },
    {
      text: "New Sale",
      to: "/billing",
      color: "bg-green-500 hover:bg-green-600",
    },
    {
      text: "Sales History",
      to: "/sales",
      color: "bg-purple-500 hover:bg-purple-600",
    },
  ];

  if (loading) return <p className="p-4">Loading dashboard...</p>;
  if (error) return <p className="p-4 text-red-600">{error}</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">📊 Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <div key={index} className={`${card.color} p-4 rounded-lg shadow`}>
            <h2 className="text-lg font-semibold">{card.title}</h2>
            <p className="text-2xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="mt-6">
        <h2 className="text-lg font-bold mb-2">Quick Links</h2>
        <div className="flex flex-wrap gap-4">
          {quickLinks.map((link, index) => (
            <Link
              key={index}
              to={link.to}
              className={`${link.color} text-white px-4 py-2 rounded transition`}
            >
              {link.text}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
