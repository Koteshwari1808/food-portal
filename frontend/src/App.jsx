
import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API = "http://10.10.4.248:5000/api/samples";


const emptyForm = {
  sampleId: "",
  foodName: "",
  category: "Dairy",
  companyName: "",
  testType: "pH Test",
  status: "Pending",
  date: new Date().toISOString().split("T")[0]
};

function App() {
  const [samples, setSamples] = useState([]);
  const [activePage, setActivePage] = useState("Dashboard");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load samples from backend
  const loadSamples = async () => {
    try {
      const response = await axios.get(API);
      setSamples(response.data);
      setError("");
    } catch (err) {
      setError("Backend connection failed. Please start backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSamples();
  }, []);

  // Form input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or update sample
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, form);
      } else {
        await axios.post(API, form);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      await loadSamples();
    } catch (err) {
      alert("Unable to save sample. Please try again.");
    }
  };

  // Edit sample
  const handleEdit = (sample) => {
    setForm({
      sampleId: sample.sampleId || "",
      foodName: sample.foodName || "",
      category: sample.category || "Dairy",
      companyName: sample.companyName || "",
      testType: sample.testType || "pH Test",
      status: sample.status || "Pending",
      date: sample.date || new Date().toISOString().split("T")[0]
    });

    setEditingId(sample.id);
    setShowForm(true);
  };

  // Delete sample
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this sample?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API}/${id}`);
      await loadSamples();
    } catch (err) {
      alert("Unable to delete sample.");
    }
  };

  // Open new sample form
  const openNewForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  // Search samples
  const filteredSamples = samples.filter((sample) =>
    `${sample.foodName} ${sample.sampleId} ${sample.companyName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Dashboard statistics
  const pending = samples.filter(
    (s) => s.status === "Pending"
  ).length;

  const passed = samples.filter(
    (s) => s.status === "Passed"
  ).length;

  const failed = samples.filter(
    (s) => s.status === "Failed"
  ).length;

  const inProgress = samples.filter(
    (s) => s.status === "In Progress"
  ).length;

  // Sample table
  const SampleTable = ({ data }) => (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Sample ID</th>
            <th>Food Product</th>
            <th>Category</th>
            <th>Company</th>
            <th>Test Type</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan="7" className="empty-message">
                No samples found.
              </td>
            </tr>
          ) : (
            data.map((sample) => (
              <tr key={sample.id}>
                <td>{sample.sampleId || sample.id}</td>
                <td><strong>{sample.foodName}</strong></td>
                <td>{sample.category}</td>
                <td>{sample.companyName}</td>
                <td>{sample.testType}</td>
                <td>
                  <span className={`status ${(
                    sample.status || "Pending"
                  ).toLowerCase().replace(" ", "-")}`}>
                    {sample.status}
                  </span>
                </td>
                <td className="actions">
                  <button
                    className="edit-btn"
                    onClick={() => handleEdit(sample)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(sample.id)}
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

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="logo">
          <span className="logo-icon">FS</span>
          <div>
            <h2>FoodSure</h2>
            <small>Quality Testing Portal</small>
          </div>
        </div>

        <p className="menu-title">MAIN MENU</p>

        <button
          className={`menu-item ${
            activePage === "Dashboard" ? "active" : ""
          }`}
          onClick={() => setActivePage("Dashboard")}
        >
          ▦ Dashboard
        </button>

        <button
          className={`menu-item ${
            activePage === "Sample Management" ? "active" : ""
          }`}
          onClick={() => setActivePage("Sample Management")}
        >
          ▤ Sample Management
        </button>

        <button
          className={`menu-item ${
            activePage === "Food Testing" ? "active" : ""
          }`}
          onClick={() => setActivePage("Food Testing")}
        >
          ♧ Food Testing
        </button>

        <button
          className={`menu-item ${
            activePage === "Test Results" ? "active" : ""
          }`}
          onClick={() => setActivePage("Test Results")}
        >
          ▧ Test Results
        </button>

        <button
          className={`menu-item ${
            activePage === "Reports" ? "active" : ""
          }`}
          onClick={() => setActivePage("Reports")}
        >
          ▥ Reports
        </button>

        <div className="sidebar-bottom">
          <div className="profile-avatar">AD</div>
          <div>
            <strong>Administrator</strong>
            <small>Admin Account</small>
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">
          <div>
            <h2>{activePage}</h2>
            <p>Welcome back! Manage your food quality laboratory.</p>
          </div>

          <div className="top-actions">
            <span className="today">Food Quality Laboratory</span>
            <div className="admin-avatar">AD</div>
          </div>
        </header>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {/* DASHBOARD PAGE */}
        {activePage === "Dashboard" && (
          <>
            <section className="welcome-card">
              <div>
                <span className="welcome-label">
                  FOOD QUALITY MANAGEMENT
                </span>

                <h1>Quality You Can Trust.</h1>

                <p>
                  Manage food samples, monitor testing progress
                  and track quality results.
                </p>

                <button
                  className="primary-btn"
                  onClick={openNewForm}
                >
                  + Add New Sample
                </button>
              </div>

              <div className="welcome-icon">🧪</div>
            </section>

            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-icon green">▤</div>
                <p>Total Samples</p>
                <h2>{samples.length}</h2>
                <small>All registered samples</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">◷</div>
                <p>Pending Tests</p>
                <h2>{pending}</h2>
                <small>Awaiting testing</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">✓</div>
                <p>Passed Samples</p>
                <h2>{passed}</h2>
                <small>Marked as passed</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon red">!</div>
                <p>Failed Samples</p>
                <h2>{failed}</h2>
                <small>Marked as failed</small>
              </div>

            </section>

            <section className="table-section">
              <div className="section-heading">
                <div>
                  <h2>Recent Samples</h2>
                  <p>Your latest registered food samples.</p>
                </div>

                <button
                  className="primary-btn"
                  onClick={() => setActivePage("Sample Management")}
                >
                  View All
                </button>
              </div>

              {loading ? (
                <p className="empty-message">Loading samples...</p>
              ) : (
                <SampleTable data={samples.slice(-5).reverse()} />
              )}
            </section>
          </>
        )}

        {/* SAMPLE MANAGEMENT PAGE */}
        {activePage === "Sample Management" && (
          <section className="table-section">

            <div className="section-heading">
              <div>
                <h2>Sample Management</h2>
                <p>Register, edit and manage food samples.</p>
              </div>

              <button
                className="primary-btn"
                onClick={openNewForm}
              >
                + Add Sample
              </button>
            </div>

            <input
              className="search-box"
              type="text"
              placeholder="Search food, sample ID or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {loading ? (
              <p className="empty-message">Loading samples...</p>
            ) : (
              <SampleTable data={filteredSamples} />
            )}

          </section>
        )}

        {/* FOOD TESTING PAGE */}
        {activePage === "Food Testing" && (
          <section className="table-section">

            <div className="section-heading">
              <div>
                <h2>Food Testing</h2>
                <p>View registered samples and their assigned tests.</p>
              </div>

              <button
                className="primary-btn"
                onClick={() => setActivePage("Sample Management")}
              >
                Manage Samples
              </button>
            </div>

            <div className="testing-grid">
              {samples.length === 0 ? (
                <p className="empty-message">
                  No samples available. Register a sample first.
                </p>
              ) : (
                samples.map((sample) => (
                  <div className="page-card" key={sample.id}>
                    <div className="card-top">
                      <span className="test-icon">🧪</span>
                      <span className={`status ${
                        (sample.status || "Pending")
                          .toLowerCase().replace(" ", "-")
                      }`}>
                        {sample.status}
                      </span>
                    </div>

                    <h3>{sample.foodName}</h3>

                    <p>Sample ID: {sample.sampleId}</p>
                    <p>Category: {sample.category}</p>
                    <p>Company: {sample.companyName}</p>
                    <p>Assigned Test: {sample.testType}</p>

                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(sample)}
                    >
                      Update Testing Status
                    </button>
                  </div>
                ))
              )}
            </div>

          </section>
        )}

        {/* TEST RESULTS PAGE */}
        {activePage === "Test Results" && (
          <section className="table-section">

            <div className="section-heading">
              <div>
                <h2>Test Results</h2>
                <p>Review recorded testing statuses.</p>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <p>Passed</p>
                <h2>{passed}</h2>
              </div>

              <div className="stat-card">
                <p>Failed</p>
                <h2>{failed}</h2>
              </div>

              <div className="stat-card">
                <p>In Progress</p>
                <h2>{inProgress}</h2>
              </div>

              <div className="stat-card">
                <p>Pending</p>
                <h2>{pending}</h2>
              </div>
            </div>

            <SampleTable
              data={samples.filter(
                (s) => s.status === "Passed" || s.status === "Failed"
              )}
            />

            <p className="note">
              Results shown here reflect the status entered for each sample.
            </p>

          </section>
        )}

        {/* REPORTS PAGE */}
        {activePage === "Reports" && (
          <section className="table-section">

            <div className="section-heading">
              <div>
                <h2>Food Quality Reports</h2>
                <p>Overview of registered food testing samples.</p>
              </div>

              <button
                className="primary-btn"
                onClick={() => window.print()}
              >
                Print Report
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon green">▤</div>
                <p>Total Samples</p>
                <h2>{samples.length}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">◷</div>
                <p>Pending</p>
                <h2>{pending}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">✓</div>
                <p>Passed</p>
                <h2>{passed}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon red">!</div>
                <p>Failed</p>
                <h2>{failed}</h2>
              </div>
            </div>

            <h3 className="report-heading">Sample Report Details</h3>

            <SampleTable data={samples} />

          </section>
        )}

        {/* ADD / EDIT SAMPLE MODAL */}
        {showForm && (
          <div className="modal-overlay">
            <div className="modal">

              <div className="modal-heading">
                <div>
                  <h2>
                    {editingId ? "Edit Sample" : "Register New Sample"}
                  </h2>
                  <p>Enter food sample information below.</p>
                </div>

                <button
                  className="close-btn"
                  onClick={() => setShowForm(false)}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit}>

                <label>Sample ID</label>
                <input
                  name="sampleId"
                  value={form.sampleId}
                  onChange={handleChange}
                  placeholder="FS-001"
                  required
                />

                <label>Food Product Name</label>
                <input
                  name="foodName"
                  value={form.foodName}
                  onChange={handleChange}
                  placeholder="Enter food name"
                  required
                />

                <label>Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option>Dairy</option>
                  <option>Beverages</option>
                  <option>Bakery</option>
                  <option>Fruits and Vegetables</option>
                  <option>Meat and Seafood</option>
                  <option>Other</option>
                </select>

                <label>Company Name</label>
                <input
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  required
                />

                <label>Test Type</label>
                <select
                  name="testType"
                  value={form.testType}
                  onChange={handleChange}
                >
                  <option>pH Test</option>
                  <option>Moisture Test</option>
                  <option>Protein Test</option>
                  <option>Fat Test</option>
                  <option>Microbial Test</option>
                </select>

                <label>Testing Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Passed</option>
                  <option>Failed</option>
                </select>

                <label>Date</label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />

                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>

                  <button type="submit" className="primary-btn">
                    {editingId ? "Update Sample" : "Save Sample"}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

        <footer>
          © 2026 FoodSure | Food Quality Testing Portal
        </footer>

      </main>
    </div>
  );
}

export default App;
