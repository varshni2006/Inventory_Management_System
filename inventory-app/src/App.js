import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [stockSummary, setStockSummary] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("");
  const [editId, setEditId] = useState(null);

  const [stockInProductId, setStockInProductId] = useState("");
  const [stockInQty, setStockInQty] = useState("");

  const [stockOutProductId, setStockOutProductId] = useState("");
  const [stockOutQty, setStockOutQty] = useState("");

  const PRODUCT_API = "http://localhost:5001/products";
  const STOCK_IN_API = "http://localhost:5001/stock/in";
  const STOCK_OUT_API = "http://localhost:5001/stock/out";
  const STOCK_SUMMARY_API = "http://localhost:5001/stock/summary";

  const fetchProducts = async () => {
    const res = await axios.get(PRODUCT_API);
    setProducts(res.data);
  };

  const fetchStockSummary = async () => {
    const res = await axios.get(STOCK_SUMMARY_API);
    setStockSummary(res.data.products || []);
    setLowStockItems(res.data.lowStockItems || []);
    setTotalProducts(res.data.totalProducts || 0);
  };

  const refreshAll = async () => {
    await fetchProducts();
    await fetchStockSummary();
  };

  useEffect(() => {
    refreshAll();
  }, []);

const handleProductSubmit = async (e) => {
  e.preventDefault();

  if (!name || !sku || !category) {
    alert("All fields required");
    return;
  }

  try {
    if (editId) {
      await axios.put(`${PRODUCT_API}/${editId}`, { name, sku, category });
      alert("Product Updated");
    } else {
      await axios.post(PRODUCT_API, { name, sku, category });
      alert("Product Added");
    }

    // Reset form
    setName("");
    setSku("");
    setCategory("");
    setEditId(null);
    refreshAll();

  } catch (error) {
    // 🔴 Handle API error here
    if (error.response && error.response.data) {
      alert(error.response.data.message);   // 👉 "SKU already exists..."
    } else {
      alert("Something went wrong!");
    }
  }
};

  const handleEdit = (p) => {
    setEditId(p.id);
    setName(p.name);
    setSku(p.sku);
    setCategory(p.category);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await axios.delete(`${PRODUCT_API}/${id}`);
    refreshAll();
  };

  const handleStockIn = async (e) => {
    e.preventDefault();

    await axios.post(STOCK_IN_API, {
      product_id: Number(stockInProductId),
      quantity: Number(stockInQty),
    });

    setStockInProductId("");
    setStockInQty("");
    refreshAll();
  };

  const handleStockOut = async (e) => {
    e.preventDefault();

    try {
      await axios.post(STOCK_OUT_API, {
        product_id: Number(stockOutProductId),
        quantity: Number(stockOutQty),
      });

      setStockOutProductId("");
      setStockOutQty("");
      refreshAll();
    } catch (err) {
      alert(err.response?.data?.message || "Error reducing stock");
    }
  };

  return (
    <div className="glass-app">
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>
      <div className="bg-orb orb-3"></div>

      <div className="glass-wrapper">
        <header className="hero glass-card fade-up">
          <div>
            <p className="hero-tag">Smart Inventory Dashboard</p>
            <h1>Inventory Management System</h1>
            <p className="hero-subtitle">
              Track products, manage stock, and monitor low inventory with a clean
              glassmorphism interface.
            </p>
          </div>
        </header>

        <section className="dashboard-grid fade-up delay-1">
          <div className="metric-card glass-card metric-blue">
            <div className="metric-label">Total Products</div>
            <div className="metric-value">{totalProducts}</div>
          </div>

          <div className="metric-card glass-card metric-orange">
            <div className="metric-label">Low Stock Items</div>
            <div className="metric-value">{lowStockItems.length}</div>
          </div>
        </section>

        <section className="glass-card section-card fade-up delay-2">
          <div className="section-head">
            <h2>{editId ? "Edit Product" : "Add Product"}</h2>
            <span className="section-badge">
              {editId ? "Update Mode" : "Create Mode"}
            </span>
          </div>

          <form className="form-row" onSubmit={handleProductSubmit}>
            <input
              type="text"
              placeholder="Product Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              type="text"
              placeholder="SKU"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />
            <input
              type="text"
              placeholder="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              {editId ? "Update Product" : "Add Product"}
            </button>
          </form>
        </section>

        <section className="glass-card section-card fade-up delay-3">
          <div className="section-head">
            <h2>Product List</h2>
            <span className="section-badge">CRUD Module</span>
          </div>

          <div className="table-shell">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.length > 0 ? (
                  products.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.name}</td>
                      <td>{p.sku}</td>
                      <td>{p.category}</td>
                      <td className="action-cell">
                        <button
                          className="btn btn-edit"
                          onClick={() => handleEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-delete"
                          onClick={() => handleDelete(p.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="empty-row">
                      No products found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="dual-grid fade-up delay-4">
          <section className="glass-card section-card">
            <div className="section-head">
              <h2>Stock IN</h2>
              <span className="section-badge green-badge">Increase Stock</span>
            </div>

            <form className="form-column" onSubmit={handleStockIn}>
              <input
                type="number"
                placeholder="Product ID"
                value={stockInProductId}
                onChange={(e) => setStockInProductId(e.target.value)}
              />
              <input
                type="number"
                placeholder="Quantity"
                value={stockInQty}
                onChange={(e) => setStockInQty(e.target.value)}
              />
              <button type="submit" className="btn btn-success">
                Add Stock
              </button>
            </form>
          </section>

          <section className="glass-card section-card">
            <div className="section-head">
              <h2>Stock OUT</h2>
              <span className="section-badge red-badge">Reduce Stock</span>
            </div>

            <form className="form-column" onSubmit={handleStockOut}>
              <input
                type="number"
                placeholder="Product ID"
                value={stockOutProductId}
                onChange={(e) => setStockOutProductId(e.target.value)}
              />
              <input
                type="number"
                placeholder="Quantity"
                value={stockOutQty}
                onChange={(e) => setStockOutQty(e.target.value)}
              />
              <button type="submit" className="btn btn-warning">
                Reduce Stock
              </button>
            </form>
          </section>
        </div>

        <section className="glass-card section-card fade-up delay-5">
          <div className="section-head">
            <h2>Stock Dashboard</h2>
            <span className="section-badge">Live Summary</span>
          </div>

          <div className="table-shell">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Current Stock</th>
                </tr>
              </thead>

              <tbody>
                {stockSummary.length > 0 ? (
                  stockSummary.map((p) => (
                    <tr key={p.id} className={p.stock < 10 ? "low-stock-row" : ""}>
                      <td>{p.id}</td>
                      <td>{p.name}</td>
                      <td>{p.sku}</td>
                      <td>{p.category}</td>
                      <td>{p.stock}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="empty-row">
                      No stock data available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="glass-card section-card fade-up delay-6">
          <div className="section-head">
            <h2>Low Stock Items</h2>
            <span className="section-badge red-badge">Alert Zone</span>
          </div>

          <div className="table-shell">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Stock</th>
                </tr>
              </thead>

              <tbody>
                {lowStockItems.length > 0 ? (
                  lowStockItems.map((item) => (
                    <tr key={item.id} className="low-stock-row">
                      <td>{item.id}</td>
                      <td>{item.name}</td>
                      <td>{item.sku}</td>
                      <td>{item.category}</td>
                      <td>{item.stock}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="empty-row">
                      No low stock items
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;