import React from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "./nav";
import Footer from "./Footer";
import { useContext } from "react";
import { DoctorContext } from "./context";
import { API_URL } from "../api";
import "./home.css";

const specializations = [
    "Cardiologist",
    "Neurologist",
    "Orthopedic",
    "Dermatologist",
    "Pediatrician"
];

const Home = () => {
    const navigate = useNavigate();
    const doctorContext = useContext(DoctorContext);

    const goToSpecialization = async (spec) => {
        const response = await fetch(`${API_URL}/doctor/home`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ doctor: spec }),
        });

        const data = await response.json();
        doctorContext.setGetDoc(data.doctors);
        doctorContext.setType(spec);
        navigate(`/user/doctors/${spec}`);
    };

    return (
        <div className="home-page">
            <NavBar />

            <section className="hero">
                <div className="hero-text">
                    <h1>Find the right doctor.<br />Book the right time.</h1>
                    <p>Find trusted doctors and schedule appointments easily.</p>
                    <button className="hero-btn" onClick={() => navigate("/user/doctors")}>
                        Find a Doctor
                    </button>
                </div>
            </section>

            <section className="section specializations">
                <h2>Specializations</h2>
                <div className="spec-grid">
                    {specializations.map((spec) => (
                        <div className="spec-card" key={spec} onClick={() => goToSpecialization(spec)}>
                            <h3>{spec}</h3>
                        </div>
                    ))}
                </div>
            </section>

            <section className="section how-it-works">
                <h2>How It Works</h2>
                <div className="steps-grid">
                    <div className="step-card">
                        <div className="step-number">1</div>
                        <p>Find a Doctor</p>
                    </div>
                    <div className="step-card">
                        <div className="step-number">2</div>
                        <p>Check Availability</p>
                    </div>
                    <div className="step-card">
                        <div className="step-number">3</div>
                        <p>Select a Slot</p>
                    </div>
                    <div className="step-card">
                        <div className="step-number">4</div>
                        <p>Book Appointment</p>
                    </div>
                </div>
            </section>

            <section className="section why-choose-us">
                <h2>Why Choose Us</h2>
                <div className="why-grid">
                    <div className="why-card">
                        <h3>Easy Doctor Discovery</h3>
                        <p>Browse doctors by specialization and find the right fit quickly.</p>
                    </div>
                    <div className="why-card">
                        <h3>Simple Appointment Booking</h3>
                        <p>Book a slot in a few clicks, no back and forth calls needed.</p>
                    </div>
                    <div className="why-card">
                        <h3>Doctor Availability</h3>
                        <p>See real availability before you book, so your slot is confirmed.</p>
                    </div>
                    <div className="why-card">
                        <h3>Secure Authentication</h3>
                        <p>Your account and appointment data are protected end to end.</p>
                    </div>
                    <div className="why-card">
                        <h3>AI-Assisted Healthcare</h3>
                        <p>Get AI-assisted help alongside your regular appointment flow.</p>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default Home;
