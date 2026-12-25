
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./Patient.css";

function PatientDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get("/appointments/my");
        const data = response.data;

        const results = Array.isArray(data)
          ? data
          : data.appointments || data.data || [];

        setAppointments(results);
      } catch (err) {
        console.error("Erreur :", err);
        setError(
          err.response?.data?.message ||
          "Impossible de charger les rendez-vous."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const confirmed = appointments.filter(
    (appointment) => appointment.status?.toLowerCase() === "confirmed"
  ).length;

  const pending = appointments.filter(
    (appointment) => appointment.status?.toLowerCase() === "pending"
  ).length;

  const recentAppointments = [...appointments]
    .sort(
      (a, b) =>
        new Date(b.appointmentDate) - new Date(a.appointmentDate)
    )
    .slice(0, 3);

  return (
    <div className="patient-layout">
      <aside className="patient-sidebar">
        <h2>MediCare+</h2>
        <h3>Patient Space</h3>
        <Link to="/patient/dashboard">Dashboard</Link>
        <Link to="/patient/appointments">My Appointments</Link>
        <Link to="/patient/profile">My Profile</Link>
        <Link to="/doctors">Find a Doctor</Link>
        <Link to="/">Logout</Link>
      </aside>

      <main className="patient-main">
        <h1>Welcome, Patient!</h1>
        <p>Manage your healthcare appointments.</p>

        {loading && <p>Loading dashboard...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && (
          <>
            <div className="patient-stats">
              <div className="patient-stat">
                <h2>{appointments.length}</h2>
                <p>Total Appointments</p>
              </div>

              <div className="patient-stat">
                <h2>{confirmed}</h2>
                <p>Confirmed</p>
              </div>

              <div className="patient-stat">
                <h2>{pending}</h2>
                <p>Pending</p>
              </div>
            </div>

            <h2>Recent Appointments</h2>

            <div className="patient-appointments">
              {recentAppointments.length === 0 && (
                <p>You have no appointments yet.</p>
              )}

              {recentAppointments.map((appointment) => (
                <div
                  className="patient-appointment"
                  key={appointment._id}
                >
                  <h3>
                    Dr. {appointment.doctor?.user?.firstName || ""}
                    {" "}
                    {appointment.doctor?.user?.lastName || ""}
                  </h3>

                  <p>
                    Specialty: {appointment.doctor?.specialty || "Not specified"}
                  </p>

                  <p>
                    Service: {appointment.service?.name || "Not specified"}
                  </p>

                  <p>
                    Date: {appointment.appointmentDate
                      ? new Date(appointment.appointmentDate).toLocaleDateString()
                      : "Not specified"}
                  </p>

                  <p>
                    Time: {appointment.appointmentTime || "Not specified"}
                  </p>

                  <span className={`status ${appointment.status?.toLowerCase()}`}>
                    {appointment.status}
                  </span>
                </div>
              ))}
            </div>

            <Link className="patient-button" to="/doctors">
              Book an Appointment
            </Link>
          </>
        )}
      </main>
    </div>
  );
}

export default PatientDashboard;
