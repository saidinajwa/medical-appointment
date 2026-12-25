
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./Patient.css";

function PatientProfile() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // 1. Récupérer les informations du patient connecté
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/users/me");

        const user = response.data.user;

        setFormData({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          email: user.email || "",
          phone: user.phone || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Impossible de récupérer votre profil."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // 2. Modifier les champs du formulaire
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }

  // 3. Enregistrer les modifications
  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await api.put("/users/me", {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
      });

      const user = response.data.user;

      setFormData((previousData) => ({
        ...previousData,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phone: user.phone || "",
      }));

      setMessage("Votre profil a été modifié avec succès !");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors de la modification du profil."
      );
    } finally {
      setSaving(false);
    }
  }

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
        <h1>My Profile</h1>
        <p>Manage your personal information.</p>

        {loading ? (
          <p>Loading your profile...</p>
        ) : (
          <form className="patient-form" onSubmit={handleSubmit}>
            {message && (
              <p style={{ color: "green" }}>{message}</p>
            )}

            {error && (
              <p style={{ color: "red" }}>{error}</p>
            )}

            <label>First Name</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
            />

            <label>Last Name</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
            />

            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              readOnly
            />

            <label>Phone</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />

            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

export default PatientProfile;
