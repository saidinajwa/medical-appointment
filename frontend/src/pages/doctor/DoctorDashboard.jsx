
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./Doctor.css";

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [doctorName, setDoctorName] = useState("Doctor");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Récupérer le profil du médecin
        try {
          const profileResponse = await api.get("/doctors/me");
          const doctor =
            profileResponse.data.doctor || profileResponse.data;

          if (doctor.user) {
            setDoctorName(
              `${doctor.user.firstName} ${doctor.user.lastName}`
            );
          }
        } catch (profileError) {
          console.error("Profile loading error:", profileError);
        }

        // Récupérer les rendez-vous du médecin
        const response = await api.get("/appointments/my");
        const data = response.data;

        const list = Array.isArray(data)
          ? data
          : data.appointments || [];

        setAppointments(list);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Impossible de charger le dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const pending = appointments.filter(
    (appointment) => appointment.status === "pending"
  ).length;

  const confirmed = appointments.filter(
    (appointment) => appointment.status === "confirmed"
  ).length;

  const completed = appointments.filter(
    (appointment) => appointment.status === "completed"
  ).length;

  const formatDate = (date) => {
    if (!date) return "Date non disponible";

    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const getPatientName = (patient) => {
    if (!patient) return "Patient inconnu";

    return `${patient.firstName || ""} ${patient.lastName || ""}`.trim()
      || "Patient";
  };

  const formatStatus = (status) => {
    const labels = {
      pending: "Pending",
      confirmed: "Confirmed",
      cancelled: "Cancelled",
      completed: "Completed",
    };

    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="doctor-main">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="doctor-dashboard">
      <aside className="doctor-sidebar">
        <h2>MediCare+</h2>
        <p>Doctor Space</p>

        <Link to="/doctor/dashboard">📊 Dashboard</Link>
        <Link to="/doctor/appointments">📅 Appointments</Link>
        <Link to="/doctor/profile">👤 My Profile</Link>
        <Link to="/">🏠 Home</Link>
      </aside>

      <main className="doctor-main">
        <header className="doctor-welcome">
          <div>
            <h1>Doctor Dashboard</h1>
            <p>Welcome back, Dr. {doctorName}!</p>
          </div>
          <span className="doctor-avatar">
            {doctorName.charAt(0).toUpperCase()}
          </span>
        </header>

        {error && <p className="error-message">{error}</p>}

        <section className="doctor-stats">
          <div className="doctor-stat-card">
            <span>📅</span>
            <h2>{appointments.length}</h2>
            <p>Total Appointments</p>
          </div>

          <div className="doctor-stat-card">
            <span>⏳</span>
            <h2>{pending}</h2>
            <p>Pending Requests</p>
          </div>

          <div className="doctor-stat-card">
            <span>✓</span>
            <h2>{confirmed}</h2>
            <p>Confirmed</p>
          </div>

          <div className="doctor-stat-card">
            <span>✔</span>
            <h2>{completed}</h2>
            <p>Completed</p>
          </div>
        </section>

        <section className="doctor-appointments-section">
          <div className="doctor-section-heading">
            <h2>Recent Appointments</h2>
            <Link to="/doctor/appointments">View All</Link>
          </div>

          {appointments.length === 0 ? (
            <p>No appointments found.</p>
          ) : (
            appointments.slice(0, 5).map((appointment) => (
              <div
                className="doctor-appointment-card"
                key={appointment._id}
              >
                <div>
                  <h3>{getPatientName(appointment.patient)}</h3>
                  <p>{appointment.reason || "No reason specified"}</p>
                  <p>
                    📅 {formatDate(appointment.appointmentDate)} -{" "}
                    {appointment.appointmentTime}
                  </p>
                </div>

                <span
                  className={`doctor-status ${appointment.status}`}
                >
                  {formatStatus(appointment.status)}
                </span>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default DoctorDashboard;
