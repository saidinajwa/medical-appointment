
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "./DoctorDetails.css";

function DoctorDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [booking, setBooking] = useState({
    date: "",
    time: "",
    reason: "",
    service: "",
  });

  const [dateParts, setDateParts] = useState({
    day: "",
    month: "",
    year: "",
  });

  const [message, setMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [messageType, setMessageType] = useState("");

  // Date locale au format YYYY-MM-DD
  const today = new Date();
  const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  )
    .toISOString()
    .split("T")[0];

  const currentYear = today.getFullYear();

  // Nombre de jours du mois sélectionné
  const daysInMonth =
    dateParts.year && dateParts.month
      ? new Date(
          Number(dateParts.year),
          Number(dateParts.month),
          0
        ).getDate()
      : 31;

  // Récupérer les informations du médecin
  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const response = await api.get(`/doctors/${id}`);
        const doctorData = response.data.doctor;

        setDoctor(doctorData);

        if (doctorData.services?.length > 0) {
          setBooking((previous) => ({
            ...previous,
            service: doctorData.services[0]._id,
          }));
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Impossible de trouver ce médecin."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [id]);

  // Modifier les éléments de la date
  const handleDateChange = (event) => {
    const { name, value } = event.target;

    const nextParts = {
      ...dateParts,
      [name]: value,
    };

    // Vérifier le nombre de jours du mois
    if (nextParts.year && nextParts.month && nextParts.day) {
      const maxDays = new Date(
        Number(nextParts.year),
        Number(nextParts.month),
        0
      ).getDate();

      if (Number(nextParts.day) > maxDays) {
        nextParts.day = "";
      }
    }

    setDateParts(nextParts);

    if (nextParts.day && nextParts.month && nextParts.year) {
      const formattedDate =
        `${nextParts.year}-${nextParts.month}-${nextParts.day}`;

      setBooking((previous) => ({
        ...previous,
        date: formattedDate,
      }));
    } else {
      setBooking((previous) => ({
        ...previous,
        date: "",
      }));
    }

    setMessage("");
    setMessageType("");
  };

  // Modifier les autres champs du formulaire
  const handleChange = (event) => {
    const { name, value } = event.target;

    setBooking((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setMessageType("");
  };

  // Créer un rendez-vous
  const handleBooking = async (event) => {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    if (!localStorage.getItem("token") || !user) {
      setMessage("Veuillez vous connecter avant de réserver.");
      setMessageType("error");
      return;
    }

    if (user.role !== "patient") {
      setMessage("Seuls les patients peuvent demander un rendez-vous.");
      setMessageType("error");
      return;
    }

    if (!booking.service) {
      setMessage("Veuillez sélectionner un service.");
      setMessageType("error");
      return;
    }

    if (!booking.date || booking.date < localToday) {
      setMessage("Veuillez choisir une date valide.");
      setMessageType("error");
      return;
    }

    if (!booking.time) {
      setMessage("Veuillez sélectionner une heure.");
      setMessageType("error");
      return;
    }

    try {
      setBookingLoading(true);

      const response = await api.post("/appointments", {
        doctor: doctor._id,
        service: booking.service,
        appointmentDate: booking.date,
        appointmentTime: booking.time,
        reason: booking.reason,
      });

      setMessage(
        response.data.message ||
          "Votre rendez-vous a été créé avec succès !"
      );

      setMessageType("success");

      setBooking((previous) => ({
        ...previous,
        date: "",
        time: "",
        reason: "",
      }));

      setDateParts({
        day: "",
        month: "",
        year: "",
      });
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Une erreur est survenue lors de la réservation."
      );

      setMessageType("error");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="doctor-not-found">
        Chargement du profil...
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="doctor-not-found">
        <h2>Médecin introuvable</h2>
        <p>{error}</p>
        <Link to="/doctors">Retour aux médecins</Link>
      </div>
    );
  }

  return (
    <div className="doctor-details-page">
      <nav className="details-navbar">
        <Link to="/" className="details-logo">
          MediCare+
        </Link>

        <div>
          <Link to="/">Accueil</Link>
          <Link to="/doctors">Médecins</Link>

          {user ? (
            <Link to="/patient/dashboard">Mon espace</Link>
          ) : (
            <Link to="/login">Connexion</Link>
          )}
        </div>
      </nav>

      <main className="details-container">
        <Link to="/doctors" className="back-link">
          ← Retour aux médecins
        </Link>

        {/* Informations du médecin */}
        <section className="doctor-profile">
          <div className="doctor-profile-image">
            <img
              src={
                doctor.user?.profileImage ||
                "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=700"
              }
              alt={`Dr ${doctor.user?.firstName} ${doctor.user?.lastName}`}
            />
          </div>

          <div className="doctor-profile-info">
            <span className="details-specialty">
              {(doctor.services || [])
                .map((service) => service.name)
                .join(", ")}
            </span>

            <h1>
              Dr. {doctor.user?.firstName} {doctor.user?.lastName}
            </h1>

            <p>
              {doctor.bio || "Médecin de notre équipe MediCare+."}
            </p>

            <p>Expérience : {doctor.experience} ans</p>

            <p>
              Tarif de consultation : {doctor.consultationFee} DT
            </p>

            <p>
              Téléphone : {doctor.user?.phone || "Non renseigné"}
            </p>

            <p>
              Email : {doctor.user?.email || "Non renseigné"}
            </p>

            <p>
              Disponibilité :{" "}
              {doctor.isAvailable ? "Disponible" : "Indisponible"}
            </p>
          </div>
        </section>

        {/* Formulaire de réservation */}
        <section className="booking-section">
          <div>
            <span className="details-specialty">
              PRENDRE RENDEZ-VOUS
            </span>

            <h2>Demander une consultation</h2>

            <p>
              Choisissez votre service, votre date et votre heure.
            </p>
          </div>

          <form className="booking-form" onSubmit={handleBooking}>
            <label htmlFor="service">
              Service médical
            </label>

            <select
              id="service"
              name="service"
              value={booking.service}
              onChange={handleChange}
              required
            >
              <option value="">Choisir un service</option>

              {(doctor.services || []).map((service) => (
                <option key={service._id} value={service._id}>
                  {service.name} - {service.price} DT
                </option>
              ))}
            </select>

            <label> Date du rendez-vous </label>

            <div className="date-select-group">
              <select
                name="day"
                value={dateParts.day}
                onChange={handleDateChange}
                required
              >
                <option value="">Jour</option>

                {Array.from(
                  { length: daysInMonth },
                  (_, index) => index + 1
                ).map((day) => {
                  const formattedDay = String(day).padStart(2, "0");

                  const candidateDate =
                    dateParts.year && dateParts.month
                      ? `${dateParts.year}-${dateParts.month}-${formattedDay}`
                      : "";

                  return (
                    <option
                      key={day}
                      value={formattedDay}
                      disabled={
                        Boolean(candidateDate) &&
                        candidateDate < localToday
                      }
                    >
                      {formattedDay}
                    </option>
                  );
                })}
              </select>

              <select
                name="month"
                value={dateParts.month}
                onChange={handleDateChange}
                required
              >
                <option value="">Mois</option>
                <option value="01">Janvier</option>
                <option value="02">Février</option>
                <option value="03">Mars</option>
                <option value="04">Avril</option>
                <option value="05">Mai</option>
                <option value="06">Juin</option>
                <option value="07">Juillet</option>
                <option value="08">Août</option>
                <option value="09">Septembre</option>
                <option value="10">Octobre</option>
                <option value="11">Novembre</option>
                <option value="12">Décembre</option>
              </select>

              <select
                name="year"
                value={dateParts.year}
                onChange={handleDateChange}
                required
              >
                <option value="">Année</option>

                {Array.from({ length: 5 }, (_, index) => currentYear + index).map(
                  (year) => (
                    <option key={year} value={String(year)}>
                      {year}
                    </option>
                  )
                )}
              </select>
            </div>

            <label htmlFor="time">
              Heure du rendez-vous
            </label>

            <select
              id="time"
              name="time"
              value={booking.time}
              onChange={handleChange}
              required
            >
              <option value="">Choisir une heure</option>
              <option value="09:00">09:00</option>
              <option value="10:00">10:00</option>
              <option value="11:00">11:00</option>
              <option value="13:00">13:00</option>
              <option value="14:00">14:00</option>
              <option value="15:00">15:00</option>
            </select>

            <label htmlFor="reason">
              Motif de consultation
            </label>

            <textarea
              id="reason"
              name="reason"
              value={booking.reason}
              onChange={handleChange}
              placeholder="Décrivez brièvement le motif..."
              rows="4"
            />

            <button
              type="submit"
              className="booking-btn"
              disabled={bookingLoading || !doctor.isAvailable}
            >
              {bookingLoading
                ? "Réservation en cours..."
                : "Demander un rendez-vous"}
            </button>

            {message && (
              <p
                className="booking-message"
                role="status"
                style={{
                  color:
                    messageType === "success" ? "green" : "red",
                }}
              >
                {message}
              </p>
            )}
          </form>
        </section>
      </main>

      <footer className="details-footer">
        <h3>MediCare+</h3>
        <p>Votre santé, notre priorité.</p>
      </footer>
    </div>
  );
}

export default DoctorDetails;
