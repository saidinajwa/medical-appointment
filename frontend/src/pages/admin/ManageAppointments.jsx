import { useState } from "react";
import { Link } from "react-router-dom";
import "./Admin.css";

function ManageAppointments() {
  const [appointments, setAppointments] = useState([
    { id: 1, patient: "Ahmed Ben Salem", doctor: "Dr. Sarah Ben Ali", date: "2026-12-20", status: "Pending" },
    { id: 2, patient: "Mariem Trabelsi", doctor: "Dr. Mohamed Trabelsi", date: "2026-12-21", status: "Confirmed" },
    { id: 3, patient: "Youssef Ali", doctor: "Dr. Amira Mansour", date: "2026-12-22", status: "Pending" },
  ]);

  function updateStatus(id, status) {
    setAppointments((previousAppointments) =>
      previousAppointments.map((appointment) =>
        appointment.id === id ? { ...appointment, status } : appointment
      )
    );
  }

  return (
    <div className="admin-page">
      <Link to="/admin/dashboard" className="admin-back">← Dashboard</Link>
      <h1>Manage Appointments</h1>
      <p>Monitor and update patient appointments.</p>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.id}>
                <td>{appointment.patient}</td>
                <td>{appointment.doctor}</td>
                <td>{appointment.date}</td>
                <td>
                  <span className={`appointment-status ${appointment.status.toLowerCase()}`}>
                    {appointment.status}
                  </span>
                </td>
                <td className="admin-actions">
                  <button onClick={() => updateStatus(appointment.id, "Confirmed")}>
                    Confirm
                  </button>
                  <button className="delete-btn" onClick={() => updateStatus(appointment.id, "Rejected")}>
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManageAppointments;