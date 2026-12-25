
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./Admin.css";

function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [newDoctor, setNewDoctor] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    service: "",
    experience: "",
    consultationFee: "",
    bio: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);

      const [doctorsResponse, servicesResponse] = await Promise.all([
        api.get("/doctors"),
        api.get("/services"),
      ]);

      setDoctors(doctorsResponse.data.doctors || []);
      setServices(servicesResponse.data.services || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load doctors or services."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  function handleChange(event) {
    setNewDoctor({
      ...newDoctor,
      [event.target.name]: event.target.value,
    });
  }

  async function addDoctor(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      // 1. Create the doctor's user account
      const registerResponse = await api.post("/auth/register", {
        firstName: newDoctor.firstName,
        lastName: newDoctor.lastName,
        email: newDoctor.email,
        password: newDoctor.password,
        phone: newDoctor.phone,
      });

      const user = registerResponse.data.user;
      const userId = user.id || user._id;

      // 2. Change the user's role to doctor
      await api.put(`/users/${userId}`, {
        role: "doctor",
      });

      // 3. Create the doctor's professional profile
      await api.post("/doctors", {
        user: userId,
        services: newDoctor.service ? [newDoctor.service] : [],
        bio: newDoctor.bio,
        experience: Number(newDoctor.experience),
        consultationFee: Number(newDoctor.consultationFee),
      });

      setMessage("Doctor added successfully!");

      setNewDoctor({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        phone: "",
        service: "",
        experience: "",
        consultationFee: "",
        bio: "",
      });

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to add doctor. Please check the information."
      );
    }
  }

  async function deleteDoctor(id) {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this doctor?"
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      await api.delete(`/doctors/${id}`);
      setMessage("Doctor deactivated successfully!");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to deactivate this doctor."
      );
    }
  }

  return (
    <div className="admin-page">
      <Link to="/admin/dashboard" className="admin-back">
        ← Dashboard
      </Link>

      <h1>Manage Doctors</h1>
      <p>Add and manage doctors registered on MediCare+.</p>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2>Add Doctor</h2>

      <form className="admin-form" onSubmit={addDoctor}>
        <input
          name="firstName"
          placeholder="First name"
          value={newDoctor.firstName}
          onChange={handleChange}
          required
        />

        <input
          name="lastName"
          placeholder="Last name"
          value={newDoctor.lastName}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={newDoctor.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Temporary password"
          value={newDoctor.password}
          onChange={handleChange}
          required
          minLength={6}
        />

        <input
          name="phone"
          placeholder="Phone"
          value={newDoctor.phone}
          onChange={handleChange}
          required
        />

        <select
          name="service"
          value={newDoctor.service}
          onChange={handleChange}
          required
          style={{ flex: 1, minWidth: "180px", padding: "13px" }}
        >
          <option value="">Select a specialty</option>
          {services.map((service) => (
            <option key={service._id} value={service._id}>
              {service.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          name="experience"
          placeholder="Experience (years)"
          min="0"
          value={newDoctor.experience}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="consultationFee"
          placeholder="Consultation fee"
          min="0"
          value={newDoctor.consultationFee}
          onChange={handleChange}
          required
        />

        <input
          name="bio"
          placeholder="Professional biography (optional)"
          value={newDoctor.bio}
          onChange={handleChange}
        />

        <button type="submit">Add Doctor</button>
      </form>

      <h2>Doctors List</h2>

      {loading ? (
        <p>Loading doctors...</p>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Specialty</th>
                <th>Email</th>
                <th>Experience</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {doctors.length === 0 ? (
                <tr>
                  <td colSpan="7">No doctors found.</td>
                </tr>
              ) : (
                doctors.map((doctor) => (
                  <tr key={doctor._id}>
                    <td>
                      {doctor.user
                        ? `Dr. ${doctor.user.firstName} ${doctor.user.lastName}`
                        : "Unknown"}
                    </td>

                    <td>
                      {doctor.services?.map((service) => service.name).join(", ") ||
                        "Not specified"}
                    </td>

                    <td>{doctor.user?.email || "—"}</td>
                    <td>{doctor.experience} years</td>
                    <td>{doctor.consultationFee}</td>

                    <td>
                      {doctor.isAvailable ? "Available" : "Unavailable"}
                    </td>

                    <td>
                      {doctor.isAvailable && (
                        <button
                          className="delete-btn"
                          onClick={() => deleteDoctor(doctor._id)}
                        >
                          Deactivate
                        </button>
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

export default ManageDoctors;
