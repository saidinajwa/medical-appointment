
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  const services = [
    {
      icon: "❤️",
      name: "Cardiologie",
      description: "Des soins spécialisés pour votre santé cardiaque.",
    },
    {
      icon: "🦷",
      name: "Dentisterie",
      description: "Des soins dentaires complets pour votre sourire.",
    },
    {
      icon: "🧠",
      name: "Neurologie",
      description: "Des soins spécialisés du système nerveux.",
    },
    {
      icon: "👁️",
      name: "Ophtalmologie",
      description: "Des consultations et soins pour votre vision.",
    },
  ];

  return (
    <div className="home">
      <nav className="navbar">
        <Link to="/" className="logo">
          MediCare+
        </Link>

        <div className="nav-links">
          <Link to="/">Accueil</Link>
          <Link to="/doctors">Médecins</Link>
          <Link to="/login">Connexion</Link>
          <Link to="/register" className="register-btn">
            Inscription
          </Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            VOTRE PARTENAIRE SANTÉ
          </span>

          <h1>
            Votre santé,
            <br />
            <span>Notre priorité.</span>
          </h1>

          <p>
            Prenez rendez-vous avec des médecins qualifiés.
            Votre parcours de santé commence ici.
          </p>

          <Link to="/doctors" className="main-btn">
            Trouver un médecin →
          </Link>

          <div className="hero-trust">
            <span>✓ Réservation facile</span>
            <span>✓ Médecins qualifiés</span>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=900"
            alt="Médecin professionnel"
          />
        </div>
      </section>

      <section className="services">
        <div className="section-heading">
          <span>NOS SPÉCIALITÉS</span>
          <h2>Nos services médicaux</h2>
          <p>
            Trouvez le spécialiste adapté à vos besoins de santé.
          </p>
        </div>

        <div className="service-cards">
          {services.map((service) => (
            <div className="service-card" key={service.name}>
              <div className="service-icon">
                {service.icon}
              </div>

              <h3>{service.name}</h3>
              <p>{service.description}</p>

              <Link to="/doctors">
                Découvrir les médecins →
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="why-us">
        <div>
          <span>POURQUOI MEDICARE+ ?</span>
          <h2>La santé en toute simplicité.</h2>

          <p>
            Nous facilitons la recherche de professionnels de santé
            et la gestion de vos rendez-vous médicaux.
          </p>
        </div>

        <div className="why-items">
          <p>✓ Trouver des médecins qualifiés</p>
          <p>✓ Réserver facilement un rendez-vous</p>
          <p>✓ Gérer vos consultations</p>
          <p>✓ Accéder à votre espace personnel</p>
        </div>
      </section>

      <section className="how-it-works">
        <div className="section-heading">
          <span>EN TROIS ÉTAPES</span>
          <h2>Comment ça marche ?</h2>
        </div>

        <div className="steps">
          <div className="step-card">
            <span>01</span>
            <h3>Trouver un médecin</h3>
            <p>Parcourez les médecins et choisissez votre spécialiste.</p>
          </div>

          <div className="step-card">
            <span>02</span>
            <h3>Prendre rendez-vous</h3>
            <p>Choisissez une date et une heure qui vous conviennent.</p>
          </div>

          <div className="step-card">
            <span>03</span>
            <h3>Profiter de la consultation</h3>
            <p>Consultez votre médecin à la date prévue.</p>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <h2>MediCare+</h2>
        <p>Votre santé, notre priorité.</p>
        <p>© 2026 MediCare+. Tous droits réservés.</p>
      </footer>
    </div>
  );
}

export default Home;
