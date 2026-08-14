import React from "react";
import { useNavigate } from "react-router-dom";
import "./footer.css";

const Footer = () => {
    const navigate = useNavigate();

    return (
        <footer className="site-footer">
            <div className="footer-inner">
                <div className="footer-brand">Appointify</div>

                <ul className="footer-links">
                    <li onClick={() => navigate("/")}>Home</li>
                    <li onClick={() => navigate("/user/doctors")}>Doctors</li>
                    <li onClick={() => navigate("/about")}>About Us</li>
                    <li onClick={() => navigate("/contact")}>Contact</li>
                    <li onClick={() => navigate("/user/login")}>Login</li>
                </ul>
            </div>

            <p className="footer-copy">&copy; {new Date().getFullYear()} Appointify. All rights reserved.</p>
        </footer>
    );
};

export default Footer;
