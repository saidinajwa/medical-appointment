
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./Doctor.css";

function DoctorProfile() {
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    experience: "",
    consultationFee: "",
    bio: "",
    isAvailable: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/doctors/me");
        const doctor = response.data.doctor || response.data;

        setProfile({
          firstName: doctor.user?.firstName || "",
          lastName: doctor.user?.lastName || "",
          email: doctor.user?.email || "",
          phone: doctor.user?.phone || "",
          experience: doctor.experience ?? "",
          consultationFee: doctor.consultationFee ?? "",
          bio: doctor.bio || "",
          isAvailable: doctor.isAvailable ?? true,
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Impossible de charger le profil."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      await api.put("/doctors/me", {
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
        experience: Number(profile.experience),
        consultationFee: Number(profile.consultationFee),
        bio: profile.bio,
        isAvailable: profile.isAvailable,
      });

      setMessage("Profil mis à jour avec succès !");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Erreur lors de la mise à jour du profil."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="doctor-main">Chargement du profil...</div>;
  }

  return (
    <div className="doctor-main doctor-profile-page">
      <h1>My Professional Profile</h1>
      <p>Manage your professional information.</p>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <form className="doctor-profile-form" onSubmit={handleSubmit}>
        <label>First Name</label>
        <input
          name="firstName"
          value={profile.firstName}
          onChange={handleChange}
          required
        />

        <label>Last Name</label>
        <input
          name="lastName"
          value={profile.lastName}
          onChange={handleChange}
          required
        />

        <label>Email</label>
        <input
          type="email"
          value={profile.email}
          readOnly
        />

        <label>Phone</label>
        <input
          name="phone"
          value={profile.phone}
          onChange={handleChange}
        />

        <label>Experience (years)</label>
        <input
          type="number"
          name="experience"
          min="0"
          value={profile.experience}
          onChange={handleChange}
          required
        />

        <label>Consultation Price (DT)</label>
        <input
          type="number"
          name="consultationFee"
          min="0"
          value={profile.consultationFee}
          onChange={handleChange}
          required
        />

        <label>About Me</label>
        <textarea
          name="bio"
          value={profile.bio}
          onChange={handleChange}
          rows="4"
        />

        <label>
          <input
            type="checkbox"
            name="isAvailable"
            checked={profile.isAvailable}
            onChange={handleChange}
          />
          Available for appointments
        </label>

        <button
          type="submit"
          className="doctor-save-btn"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

export default DoctorProfile;
