
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./Admin.css";

function AdminDashboard() {
  const [statistics, setStatistics] = useState([
    { title: "Total Doctors", number: 0, icon: "👨‍⚕️" },
    { title: "Total Patients", number: 0, icon: "👥" },
    { title: "Appointments", number: 0, icon: "📅" },
    { title: "Medical Services", number: 0, icon: "🩺" },
  ]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getList = (data, key) => {
      if (Array.isArray(data)) return data;
      if (Array.isArray(data[key])) return data[key];
      return [];
    };

    const fetchStatistics = async () => {
      try {
        setError("");

        const results = await Promise.allSettled([
          api.get("/doctors"),
          api.get("/users"),
          api.get("/appointments"),
          api.get("/services"),
        ]);

        const failedRequests = results.filter(
          (result) => result.status === "rejected"
        );

        const doctors =
          results[0].status === "fulfilled"
            ? getList(results[0].value.data, "doctors")
            : [];

        const users =
          results[1].status === "fulfilled"
            ? getList(results[1].value.data, "users")
            : [];

        const appointments =
          results[2].status === "fulfilled"
            ? getList(results[2].value.data, "appointments")
            : [];

        const services =
          results[3].status === "fulfilled"
            ? getList(results[3].value.data, "services")
            : [];

        const patients = users.filter(
          (user) => user.role === "patient"
        );

        setStatistics([
          {
            title: "Total Doctors",
            number: doctors.length,
            icon: "👨‍⚕️",
          },
          {
            title: "Total Patients",
            number: patients.length,
            icon: "👥",
          },
          {
            title: "Appointments",
            number: appointments.length,
            icon: "📅",
          },
          {
            title: "Medical Services",
            number: services.length,
            icon: "🩺",
          },
        ]);

        if (failedRequests.length > 0) {
          setError(
            "Certaines statistiques n'ont pas pu être chargées. Vérifie les autorisations des API."
          );
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Impossible de charger les statistiques."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>MediCare+</h2>
        <p className="admin-role">ADMIN PANEL</p>

        <nav>
          <Link to="/admin/dashboard" className="active">
            Dashboard
          </Link>
          <Link to="/admin/doctors">Manage Doctors</Link>
          <Link to="/admin/patients">Manage Patients</Link>
          <Link to="/admin/appointments">Appointments</Link>
          <Link to="/admin/services">Medical Services</Link>
          <Link to="/">Back to Home</Link>
        </nav>
      </aside>

      <main className="admin-content">
        <header className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Welcome to your administration space.</p>
          </div>
          <span className="admin-avatar">A</span>
        </header>

        {error && <p className="error-message">{error}</p>}

        <section className="admin-statistics">
          {statistics.map((item) => (
            <div className="admin-stat-card" key={item.title}>
              <span>{item.icon}</span>
              <div>
                <h3>{loading ? "..." : item.number}</h3>
                <p>{item.title}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="admin-welcome">
          <h2>Welcome to MediCare+ Administration</h2>
          <p>
            Manage doctors, patients, appointments and medical services
            from one central dashboard.
          </p>
        </section>

        <section className="admin-quick-links">
          <h2>Quick Management</h2>

          <div className="admin-management-grid">
            <Link to="/admin/doctors">👨‍⚕️ Manage Doctors →</Link>
            <Link to="/admin/patients">👥 Manage Patients →</Link>
            <Link to="/admin/appointments">📅 Manage Appointments →</Link>
            <Link to="/admin/services">🩺 Manage Services →</Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
