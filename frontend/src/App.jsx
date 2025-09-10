import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import ProductsPage from "./pages/ProductsPage";
import BillingPage from "./pages/BillingPage";
import SalesHistoryPage from "./pages/SalesHistoryPage";

function App() {
  return (
    <Router>

      <Navbar />
      <div className="p-4 mx-16">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/billing" element={<BillingPage />} />
          <Route path="/sales-history" element={<SalesHistoryPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
