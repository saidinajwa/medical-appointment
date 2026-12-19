import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home">

      <nav className="navbar">
        <h2 className="logo">MediCare+</h2>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/doctors">Doctors</Link>
          <Link to="/login">Login</Link>
          <Link to="/register" className="register-btn">
            Register
          </Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <h1>
            Your Health,
            <span> Our Priority.</span>
          </h1>

          <p>
            Book appointments with the best doctors.
            Your healthcare journey starts here.
          </p>

          <Link to="/doctors" className="main-btn">
            Find a Doctor
          </Link>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=700"
            alt="Doctor"
          />
        </div>
      </section>

      <section className="services">
        <h2>Our Medical Services</h2>

        <div className="service-cards">
          <div className="service-card">❤️ Cardiology</div>
          <div className="service-card">🦷 Dentistry</div>
          <div className="service-card">🧠 Neurology</div>
          <div className="service-card">👁️ Ophthalmology</div>
        </div>
      </section>

    </div>
  );
}

export default Home;