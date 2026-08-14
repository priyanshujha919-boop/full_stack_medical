import React, { useState } from "react";
import NavBar from "./nav";
import Footer from "./Footer";
import { API_URL } from "../api";
import "./contact.css";

const Contact = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState({ sending: false, sent: false, error: "" });

    const sendMessage = async () => {
        if (!name || !email || !subject || !message) {
            setStatus({ sending: false, sent: false, error: "Please fill in all fields." });
            return;
        }

        setStatus({ sending: true, sent: false, error: "" });

        try {
            const response = await fetch(`${API_URL}/contact`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, subject, message }),
            });

            const data = await response.json();

            if (!data.success) throw new Error(data.message || "Something went wrong");

            setStatus({ sending: false, sent: true, error: "" });
            setName("");
            setEmail("");
            setSubject("");
            setMessage("");
        } catch (error) {
            setStatus({ sending: false, sent: false, error: error.message });
        }
    };

    return (
        <div className="contact-page">
            <NavBar />

            <div className="contact-container">
                <h1>Contact Us</h1>
                <p className="contact-subtitle">Have a question? Send us a message and we'll get back to you.</p>

                <div className="contact-form">
                    {status.sent && <p className="contact-success">Message sent successfully!</p>}
                    {status.error && <p className="contact-error">{status.error}</p>}

                    <div className="form_row">
                        <label>Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                    </div>

                    <div className="form_row">
                        <label>Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                    </div>

                    <div className="form_row">
                        <label>Subject</label>
                        <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What's this about?" />
                    </div>

                    <div className="form_row">
                        <label>Message</label>
                        <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Your message" rows="5" />
                    </div>

                    <button onClick={sendMessage} disabled={status.sending}>
                        {status.sending ? "Sending..." : "Send Message"}
                    </button>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Contact;
