import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "./nav";
import Footer from "./Footer";
import "./doctorList.css";
import "./patientDashboard.css";
import { API_URL } from "../api";

const FILTERS = ["Upcoming", "Pending", "Completed", "Cancelled", "Rejected"];

// PENDING/ACCEPTED appointments in the future count as "upcoming",
// everything else is grouped by its own status
function matchesFilter(appointment, filter) {
    if (filter === "Upcoming") return appointment.status === "ACCEPTED";
    if (filter === "Pending") return appointment.status === "PENDING";
    if (filter === "Completed") return appointment.status === "COMPLETED";
    if (filter === "Cancelled") return appointment.status === "CANCELLED";
    if (filter === "Rejected") return appointment.status === "REJECTED";
    return true;
}

const UserAppointmentPage = () => {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [filter, setFilter] = useState("Upcoming");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadAppointments = async () => {
        try {
            const response = await fetch(`${API_URL}/appointments/my`, {
                method: "GET",
                credentials: "include",
            });

            if (response.status === 401) {
                navigate("/user/login");
                return;
            }

            const data = await response.json();

            if (!data.success) throw new Error(data.message || "Could not load appointments");

            setAppointments(data.appointments);
        } catch (err) {
            setError(err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments();
    }, []);

    const cancelAppointment = async (id) => {
        try {
            const response = await fetch(`${API_URL}/appointments/${id}/cancel`, {
                method: "PATCH",
                credentials: "include",
            });

            const data = await response.json();

            if (!data.success) throw new Error(data.message);

            alert("Appointment cancelled successfully");
            await loadAppointments();
        } catch (err) {
            alert(err.message || "Something went wrong");
        }
    };

    const visibleAppointments = appointments.filter((a) => matchesFilter(a, filter));

    return (
        <div>
            <NavBar />

            <div className="patient-dashboard">
                <h1>My Appointments</h1>

                <div className="filter-tabs">
                    {FILTERS.map((f) => (
                        <button
                            key={f}
                            className={filter === f ? "active" : ""}
                            onClick={() => setFilter(f)}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                {loading && <p className="empty-text">Loading...</p>}
                {error && <p className="empty-text">{error}</p>}

                {!loading && !error && visibleAppointments.length === 0 && (
                    <p className="empty-text">No data found</p>
                )}

                <div className="appointment-cards">
                    {visibleAppointments.map((appointment) => {
                        const doctor = appointment.doctorId;

                        return (
                            <div className="doctor-profile-card" key={appointment._id}>
                                <div className="doctor-avatar">
                                    {doctor?.firstName?.charAt(0)}
                                </div>

                                <h2>Dr. {doctor?.firstName}</h2>

                                <div className="doctor-info">
                                    <p><strong>Specialization:</strong> {doctor?.specialization}</p>
                                    <p><strong>Hospital:</strong> {doctor?.hospitalName}</p>
                                    <p><strong>Date:</strong> {appointment.appointmentDate}</p>
                                    <p><strong>Time:</strong> {appointment.startTime} - {appointment.endTime}</p>
                                    <p><strong>Queue Position:</strong> {appointment.queuePosition}</p>
                                    <p><strong>Status:</strong> <span className={`status-badge status-${appointment.status.toLowerCase()}`}>{appointment.status}</span></p>
                                </div>

                                {(appointment.status === "PENDING" || appointment.status === "ACCEPTED") && (
                                    <button className="appointment-btn cancel-btn" onClick={() => cancelAppointment(appointment._id)}>
                                        Cancel Appointment
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default UserAppointmentPage;
