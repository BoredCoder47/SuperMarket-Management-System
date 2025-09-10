import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react"; // npm install lucide-react

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const linkClass =
    "block px-4 py-2 rounded-lg font-medium transition-colors duration-200";
  const activeClass = "bg-blue-600 text-white shadow-md";
  const inactiveClass =
    "text-blue-100 hover:bg-blue-500 hover:text-white";

  const menuLinks = [
    { to: "/", label: "Dashboard" },
    { to: "/products", label: "Products" },
    { to: "/billing", label: "Billing" },
    { to: "/sales-history", label: "Sales History" },
  ];

  return (
    <nav className="bg-gradient-to-r from-blue-700 to-indigo-700 shadow-lg">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <h1 className="text-xl font-bold text-white">🛒 Supermarket</h1>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-2">
            {menuLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `${linkClass} ${
                    isActive ? activeClass : inactiveClass
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-white"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden px-4 pb-3 space-y-2 bg-blue-600">
          {menuLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `${linkClass} ${
                  isActive ? "bg-white text-blue-600" : "text-white hover:bg-blue-500"
                }`
              }
              onClick={() => setIsOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      )}
    </nav>
  );
}
