
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./Doctor.css";

function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchAppointments = async () => {
    try {
      setError("");
      const response = await api.get("/appointments/my");

      const data = response.data;
      const list = Array.isArray(data)
        ? data
        : data.appointments || [];

      setAppointments(list);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Impossible de charger les rendez-vous."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      setUpdatingId(id);
      setError("");
      setMessage("");

      await api.patch(`/appointments/${id}/status`, {
        status: newStatus,
      });

      setMessage(
        newStatus === "confirmed"
          ? "Rendez-vous confirmé avec succès !"
          : "Rendez-vous marqué comme terminé !"
      );

      await fetchAppointments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Erreur lors de la modification du rendez-vous."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getPatientName = (patient) => {
    if (!patient) return "Patient inconnu";

    return `${patient.firstName || ""} ${patient.lastName || ""}`.trim()
      || "Patient";
  };

  const formatDate = (date) => {
    if (!date) return "Date non disponible";

    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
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
        <p>Loading appointments...</p>
      </div>
    );
  }

  return (
    <div className="doctor-main doctor-appointments-page">
      <h1>My Appointments</h1>
      <p>Manage your patient appointment requests.</p>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <div className="doctor-appointments-list">
        {appointments.length === 0 ? (
          <p>No appointments found.</p>
        ) : (
          appointments.map((appointment) => (
            <div
              className="doctor-appointment-card"
              key={appointment._id}
            >
              <div>
                <h3>{getPatientName(appointment.patient)}</h3>

                <p>{appointment.reason || "No reason specified"}</p>

                <p>📅 {formatDate(appointment.appointmentDate)}</p>

                <p>🕒 {appointment.appointmentTime}</p>

                <span
                  className={`doctor-status ${appointment.status}`}
                >
                  {formatStatus(appointment.status)}
                </span>
              </div>

              <div className="doctor-action-buttons">
                {appointment.status === "pending" && (
                  <button
                    className="accept-btn"
                    disabled={updatingId === appointment._id}
                    onClick={() =>
                      updateStatus(appointment._id, "confirmed")
                    }
                  >
                    {updatingId === appointment._id
                      ? "Updating..."
                      : "Confirm"}
                  </button>
                )}

                {appointment.status === "confirmed" && (
                  <button
                    className="accept-btn"
                    disabled={updatingId === appointment._id}
                    onClick={() =>
                      updateStatus(appointment._id, "completed")
                    }
                  >
                    {updatingId === appointment._id
                      ? "Updating..."
                      : "Mark as Completed"}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default DoctorAppointments;
