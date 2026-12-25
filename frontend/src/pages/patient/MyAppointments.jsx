
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./Patient.css";

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get("/appointments/my");

        const data = response.data;
        setAppointments(
          Array.isArray(data)
            ? data
            : data.appointments || data.data || []
        );
      } catch (err) {
        console.error("Erreur rendez-vous :", err);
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
        <h1>My Appointments</h1>
        <p>Here you can view your medical appointments.</p>

        {loading && <p>Loading appointments...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && appointments.length === 0 && (
          <p>You have no appointments yet.</p>
        )}

        {!loading && appointments.map((appointment) => (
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

        <Link className="patient-button" to="/doctors">
          Book a New Appointment
        </Link>
      </main>
    </div>
  );
}

export default MyAppointments;
