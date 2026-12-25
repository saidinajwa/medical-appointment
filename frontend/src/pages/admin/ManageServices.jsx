
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./Admin.css";

function ManageServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [newService, setNewService] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    duration: 30,
  });

  async function loadServices() {
    try {
      setLoading(true);
      const response = await api.get("/services");
      setServices(response.data.services || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load services."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setNewService({ ...newService, [name]: value });
  }

  async function addService(event) {
    event.preventDefault();
    setMessage("");

    if (
      !newService.name.trim() ||
      !newService.description.trim() ||
      !newService.category.trim() ||
      newService.price === "" ||
      Number(newService.price) < 0
    ) {
      setMessage("Please complete all required fields correctly.");
      return;
    }

    try {
      await api.post("/services", {
        ...newService,
        price: Number(newService.price),
        duration: Number(newService.duration),
      });

      setMessage("Service added successfully!");
      setNewService({
        name: "",
        description: "",
        category: "",
        price: "",
        duration: 30,
      });

      await loadServices();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to add service."
      );
    }
  }

  async function deleteService(id) {
    if (!window.confirm("Are you sure you want to deactivate this service?")) {
      return;
    }

    try {
      await api.delete(`/services/${id}`);
      setMessage("Service deactivated successfully.");
      await loadServices();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to deactivate service."
      );
    }
  }

  return (
    <div className="admin-page">
      <Link to="/admin/dashboard" className="admin-back">
        Back to Dashboard
      </Link>

      <h1>Manage Medical Services</h1>

      {message && <p>{message}</p>}

      <form className="admin-form" onSubmit={addService}>
        <h2>Add New Service</h2>

        <input
          name="name"
          placeholder="Service name"
          value={newService.name}
          onChange={handleChange}
          required
        />

        <input
          name="description"
          placeholder="Description"
          value={newService.description}
          onChange={handleChange}
          required
        />

        <input
          name="category"
          placeholder="Category"
          value={newService.category}
          onChange={handleChange}
          required
        />

        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          placeholder="Price"
          value={newService.price}
          onChange={handleChange}
          required
        />

        <input
          name="duration"
          type="number"
          min="1"
          placeholder="Duration (minutes)"
          value={newService.duration}
          onChange={handleChange}
        />

        <button type="submit">Add Service</button>
      </form>

      <h2>Existing Services</h2>

      {loading ? (
        <p>Loading services...</p>
      ) : services.length === 0 ? (
        <p>No active services found.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Category</th>
              <th>Price</th>
              <th>Duration</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {services.map((service) => (
              <tr key={service._id}>
                <td>{service.name}</td>
                <td>{service.description}</td>
                <td>{service.category}</td>
                <td>{service.price}</td>
                <td>{service.duration} min</td>
                <td>
                  <button
                    type="button"
                    onClick={() => deleteService(service._id)}
                  >
                    Deactivate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ManageServices;
