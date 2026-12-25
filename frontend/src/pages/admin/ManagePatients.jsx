
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./Admin.css";

function ManagePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Récupérer les patients depuis MongoDB
  const loadPatients = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users");

      const allUsers = response.data.users || [];

      const patientUsers = allUsers.filter(
        (user) => user.role === "patient"
      );

      setPatients(patientUsers);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load patients."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  // Désactiver un patient
  async function deletePatient(id) {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this patient?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api.delete(`/users/${id}`);

      setMessage("Patient deactivated successfully!");

      await loadPatients();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to deactivate this patient."
      );
    }
  }

  return (
    <div className="admin-page">

      <Link to="/admin/dashboard" className="admin-back">
        ← Dashboard
      </Link>

      <h1>Manage Patients</h1>

      <p>View and manage patients registered on MediCare+.</p>

      {message && (
        <p style={{ color: "green", marginTop: "15px" }}>
          {message}
        </p>
      )}

      {error && (
        <p style={{ color: "red", marginTop: "15px" }}>
          {error}
        </p>
      )}

      <h2 style={{ marginTop: "30px" }}>Patients List</h2>

      {loading ? (
        <p>Loading patients...</p>
      ) : (
        <div className="admin-table-wrapper">

          <table className="admin-table">

            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {patients.length === 0 ? (
                <tr>
                  <td colSpan="5">
                    No patients found.
                  </td>
                </tr>
              ) : (
                patients.map((patient) => (
                  <tr key={patient._id}>

                    <td>
                      {patient.firstName} {patient.lastName}
                    </td>

                    <td>{patient.email}</td>

                    <td>{patient.phone || "—"}</td>

                    <td>
                      {patient.isActive ? "Active" : "Inactive"}
                    </td>

                    <td>
                      {patient.isActive ? (
                        <button
                          className="delete-btn"
                          onClick={() => deletePatient(patient._id)}
                        >
                          Deactivate
                        </button>
                      ) : (
                        <span>Deactivated</span>
                      )}
                    </td>

                  </tr>
                ))
              )}
            </tbody>

          </table>

        </div>
      )}

    </div>
  );
}

export default ManagePatients;
