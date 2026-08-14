import React from "react";
import NavBar from "./nav";
import Footer from "./Footer";
import "./about.css";

const About = () => {
    return (
        <div className="about-page">
            <NavBar />

            <div className="about-container">
                <h1>About Appointify</h1>

                <section className="about-section">
                    <h2>About the Platform</h2>
                    <p>
                        Appointify helps patients find doctors, check their availability, book
                        appointments, and manage their appointments and healthcare-related
                        information in one place.
                    </p>
                </section>

                <section className="about-section">
                    <h2>Our Mission</h2>
                    <p>
                        We want booking a doctor's appointment to be as simple as possible,
                        making healthcare more accessible by removing the friction of phone
                        calls and walk-ins.
                    </p>
                </section>

                <section className="about-section">
                    <h2>How the Platform Works</h2>
                    <div className="flow-diagram">
                        <div className="flow-step">Patient</div>
                        <div className="flow-arrow">&#8595;</div>
                        <div className="flow-step">Find Doctor</div>
                        <div className="flow-arrow">&#8595;</div>
                        <div className="flow-step">Check Availability</div>
                        <div className="flow-arrow">&#8595;</div>
                        <div className="flow-step">Select Slot</div>
                        <div className="flow-arrow">&#8595;</div>
                        <div className="flow-step">Book Appointment</div>
                        <div className="flow-arrow">&#8595;</div>
                        <div className="flow-step">Doctor Accepts</div>
                        <div className="flow-arrow">&#8595;</div>
                        <div className="flow-step">Consultation</div>
                    </div>
                </section>

                <section className="about-section">
                    <h2>Future Scope</h2>
                    <p>
                        We're continuing to build out AI-assisted features on top of the
                        appointment platform to help patients and doctors along the way.
                    </p>
                </section>
            </div>

            <Footer />
        </div>
    );
};

export default About;
