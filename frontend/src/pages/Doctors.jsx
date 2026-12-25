
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Doctors.css";

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Récupérer les médecins depuis MongoDB
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await api.get("/doctors");
        setDoctors(response.data.doctors || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Impossible de charger les médecins."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  // Récupérer les spécialités disponibles
  const specialties = useMemo(() => {
    const allSpecialties = doctors.flatMap((doctor) =>
      (doctor.services || []).map((service) => service.name)
    );

    return [...new Set(allSpecialties)];
  }, [doctors]);

  // Recherche et filtrage
  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const fullName =
        `${doctor.user?.firstName || ""} ${doctor.user?.lastName || ""}`;

      const doctorSpecialties = (doctor.services || [])
        .map((service) => service.name)
        .join(" ");

      const matchesSearch =
        fullName.toLowerCase().includes(search.toLowerCase()) ||
        doctor.bio?.toLowerCase().includes(search.toLowerCase()) ||
        doctorSpecialties.toLowerCase().includes(search.toLowerCase());

      const matchesSpecialty =
        specialty === "All" ||
        (doctor.services || []).some(
          (service) => service.name === specialty
        );

      return matchesSearch && matchesSpecialty;
    });
  }, [doctors, search, specialty]);

  return (
    <div className="doctors-page">
      <nav className="doctors-navbar">
        <Link to="/" className="doctors-logo">
          MediCare+
        </Link>

        <div>
          <Link to="/">Accueil</Link>
          <Link to="/doctors">Médecins</Link>
          <Link to="/login">Connexion</Link>
          <Link to="/register" className="doctors-register">
            Inscription
          </Link>
        </div>
      </nav>

      <header className="doctors-hero">
        <span>NOTRE ÉQUIPE MÉDICALE</span>
        <h1>Trouvez le médecin qu'il vous faut</h1>
        <p>
          Consultez notre équipe médicale et choisissez
          le spécialiste adapté à vos besoins.
        </p>
      </header>

      <main className="doctors-container">
        <div className="doctors-filters">
          <input
            type="search"
            placeholder="Rechercher un médecin ou une spécialité..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={specialty}
            onChange={(event) => setSpecialty(event.target.value)}
          >
            <option value="All">Toutes les spécialités</option>

            {specialties.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="doctors-results">
          <h2>Nos médecins disponibles</h2>
          <p>
            {filteredDoctors.length} médecin(s) trouvé(s)
          </p>
        </div>

        {loading ? (
          <p>Chargement des médecins...</p>
        ) : error ? (
          <p className="no-doctors">{error}</p>
        ) : filteredDoctors.length > 0 ? (
          <div className="doctors-grid">
            {filteredDoctors.map((doctor) => (
              <article className="doctor-card" key={doctor._id}>
                <img
                  src={
                    doctor.user?.profileImage ||
                    "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=500"
                  }
                  alt={`Dr ${doctor.user?.firstName || ""} ${doctor.user?.lastName || ""}`}
                />

                <div className="doctor-card-content">
                  <span className="doctor-specialty">
                    {(doctor.services || [])
                      .map((service) => service.name)
                      .join(", ") || "Médecine générale"}
                  </span>

                  <h3>
                    Dr. {doctor.user?.firstName} {doctor.user?.lastName}
                  </h3>

                  <p>
                    {doctor.bio || "Médecin de notre équipe MediCare+."}
                  </p>

                  <div className="doctor-info">
                    <span>
                      Expérience : {doctor.experience} ans
                    </span>

                    <span>
                      Tarif : {doctor.consultationFee} DT
                    </span>

                    <span>
                      {doctor.isAvailable
                        ? "Disponible"
                        : "Indisponible"}
                    </span>
                  </div>

                  <div>
                    <Link
                      to={`/doctors/${doctor._id}`}
                      className="doctor-details-btn"
                    >
                      Voir le profil →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="no-doctors">
            <h3>Aucun médecin trouvé</h3>
            <p>Essayez un autre nom ou une autre spécialité.</p>
          </div>
        )}
      </main>

      <footer className="doctors-footer">
        <h3>MediCare+</h3>
        <p>Votre santé, notre priorité.</p>
      </footer>
    </div>
  );
}

export default Doctors;
