import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));
  const [payments, setPayments] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [activeTab, setActiveTab] = useState("bills");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [newUserId, setNewUserId] = useState("");
  const [newMonth, setNewMonth] = useState("");
  const [newAmount, setNewAmount] = useState("");

  const [tenantName, setTenantName] = useState("");
  const [tenantEmail, setTenantEmail] = useState("");
  const [tenantPass, setTenantPass] = useState("");
  const [tenantRoom, setTenantRoom] = useState("");

  const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      setToken(res.data.token);
      setRole(res.data.role);
      window.location.reload();
    } catch {
      alert("Login gagal");
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try { await api.post("/logout"); } catch {}
    localStorage.clear();
    window.location.reload();
  };

  const handleCreateBill = async (e) => {
    e.preventDefault();
    await api.post("/payments", {
      user_id: newUserId,
      month: newMonth,
      amount: newAmount,
    });
    window.location.reload();
  };

  const handleVerify = async (id) => {
    if (!window.confirm("Verifikasi invoice ini?")) return;
    await api.put(`/payments/${id}`);
    window.location.reload();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus invoice ini?")) return;
    await api.delete(`/payments/${id}`);
    window.location.reload();
  };

  const handleAddTenant = async (e) => {
    e.preventDefault();
    await api.post("/tenants", {
      name: tenantName,
      email: tenantEmail,
      password: tenantPass,
      room_number: tenantRoom,
    });
    window.location.reload();
  };

  useEffect(() => {
    if (token) {
      api.get("/dashboard").then((res) => {
        setPayments(res.data.data);
        setTenants(res.data.tenants || []);
      });
    }
  }, [token]);

  /* ================= LOGIN ================= */
  if (!token) {
    return (
      <div className="main-container">
        <div className="login-card">
          <h1>🏨 Pink Hotel</h1>
          <p>Hotel Room Rental System</p>

          <form onSubmit={handleLogin}>
            <input className="input-box" type="email" placeholder="Email" onChange={e => setEmail(e.target.value)} required />
            <input className="input-box" type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} required />
            <button className="btn-primary" disabled={loading}>
              {loading ? "Loading..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  /* ================= DASHBOARD ================= */
  return (
    <div className="main-container">
      <div className="dashboard-card">

        <header className="header">
          <div>
            <h2>{role === "admin" ? "Admin Hotel" : "Hotel Guest"}</h2>
            <span>Luxury Room Management</span>
          </div>
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </header>

        {role === "admin" && (
          <div className="tabs">
            <button className={activeTab === "bills" ? "active" : ""} onClick={() => setActiveTab("bills")}>
              🧾 Invoice
            </button>
            <button className={activeTab === "tenants" ? "active" : ""} onClick={() => setActiveTab("tenants")}>
              👥 Guests
            </button>
          </div>
        )}

        {activeTab === "bills" && (
          <>
            {role === "admin" && (
              <form className="form-card" onSubmit={handleCreateBill}>
                <h3>Create Invoice</h3>
                <select onChange={e => setNewUserId(e.target.value)} required>
                  <option value="">Select Guest</option>
                  {tenants.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} - Room {t.room?.number}
                    </option>
                  ))}
                </select>
                <input placeholder="Stay Period" onChange={e => setNewMonth(e.target.value)} required />
                <input type="number" placeholder="Total Price" onChange={e => setNewAmount(e.target.value)} required />
                <button className="btn-primary">Save</button>
              </form>
            )}

            {/* TABLE WRAPPER (ANTI GESER) */}
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Guest</th>
                    <th>Room</th>
                    <th>Price</th>
                    <th>Status</th>
                    {role === "admin" && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p.id}>
                      <td>{p.month}</td>
                      <td>{p.user?.name}</td>
                      <td>{p.user?.room?.number}</td>
                      <td>Rp {Number(p.amount).toLocaleString()}</td>
                      <td><span className={`badge ${p.status}`}>{p.status}</span></td>
                      {role === "admin" && (
                        <td>
                          {p.status === "pending" && (
                            <button className="btn-verif" onClick={() => handleVerify(p.id)}>✔</button>
                          )}
                          <button className="btn-delete" onClick={() => handleDelete(p.id)}>✖</button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "tenants" && role === "admin" && (
          <form className="form-card" onSubmit={handleAddTenant}>
            <h3>Add Guest</h3>
            <input placeholder="Name" onChange={e => setTenantName(e.target.value)} required />
            <input placeholder="Email" onChange={e => setTenantEmail(e.target.value)} required />
            <input placeholder="Room Number" onChange={e => setTenantRoom(e.target.value)} required />
            <input type="password" placeholder="Password" onChange={e => setTenantPass(e.target.value)} required />
            <button className="btn-primary">Save</button>
          </form>
        )}

      </div>
    </div>
  );
}

export default App;
