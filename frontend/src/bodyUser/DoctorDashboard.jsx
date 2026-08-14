import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../api";
import "./doctorDashboard.css";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const DoctorDashboard = () => {
    const navigate = useNavigate();

    const [tab, setTab] = useState("appointments");
    const [appointments, setAppointments] = useState([]);
    const [profile, setProfile] = useState(null);
    const [availability, setAvailability] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadEverything = async () => {
        try {
            const [appointmentsRes, profileRes] = await Promise.all([
                fetch(`${API_URL}/appointments/doctor`, { credentials: "include" }),
                fetch(`${API_URL}/doctor/profile`, { credentials: "include" }),
            ]);

            if (appointmentsRes.status === 401 || profileRes.status === 401) {
                navigate("/doctor/login");
                return;
            }

            const appointmentsData = await appointmentsRes.json();
            const profileData = await profileRes.json();

            if (!appointmentsData.success) throw new Error(appointmentsData.message);
            if (!profileData.success) throw new Error(profileData.message);

            setAppointments(appointmentsData.appointments);
            setProfile(profileData.doctor);
            setAvailability(profileData.doctor.availability || []);
        } catch (err) {
            setError(err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEverything();
    }, []);

    const updateAppointmentStatus = async (id, action) => {
        try {
            const response = await fetch(`${API_URL}/appointments/${id}/${action}`, {
                method: "PATCH",
                credentials: "include",
            });

            const data = await response.json();

            if (!data.success) throw new Error(data.message);

            await loadEverything();
        } catch (err) {
            alert(err.message || "Something went wrong");
        }
    };

    const addAvailabilityRow = () => {
        setAvailability([...availability, { day: "Monday", startTime: "10:00", endTime: "17:00" }]);
    };

    const updateAvailabilityRow = (index, field, value) => {
        const updated = [...availability];
        updated[index] = { ...updated[index], [field]: value };
        setAvailability(updated);
    };

    const removeAvailabilityRow = (index) => {
        setAvailability(availability.filter((_, i) => i !== index));
    };

    const saveAvailability = async () => {
        try {
            const response = await fetch(`${API_URL}/doctor/availability`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ availability }),
            });

            const data = await response.json();

            if (!data.success) throw new Error(data.message);

            alert("Availability updated successfully");
        } catch (err) {
            alert(err.message || "Something went wrong");
        }
    };

    const saveProfile = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API_URL}/doctor/profile`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(profile),
            });

            const data = await response.json();

            if (!data.success) throw new Error(data.message);

            alert("Profile updated successfully");
        } catch (err) {
            alert(err.message || "Something went wrong");
        }
    };

    const logout = async () => {
        await fetch(`${API_URL}/doctor/logout`, { method: "POST", credentials: "include" });
        navigate("/doctor/login");
    };

    if (loading) return <div className="loading">Loading...</div>;
    if (error) return <div className="loading">{error}</div>;

    const today = new Date().toISOString().split("T")[0];
    const todaysAppointments = appointments.filter((a) => a.appointmentDate === today);
    const pending = appointments.filter((a) => a.status === "PENDING");
    const accepted = appointments.filter((a) => a.status === "ACCEPTED");
    const completed = appointments.filter((a) => a.status === "COMPLETED");

    return (
        <div className="doctor-dashboard">
            <div className="dashboard-topbar">
                <h2>Doctor Dashboard</h2>
                <button className="logout-btn" onClick={logout}>Logout</button>
            </div>

            <div className="dashboard-stats">
                <div className="stat-card"><h2>{todaysAppointments.length}</h2><p>Today's Appointments</p></div>
                <div className="stat-card"><h2>{pending.length}</h2><p>Pending Requests</p></div>
                <div className="stat-card"><h2>{accepted.length}</h2><p>Accepted</p></div>
                <div className="stat-card"><h2>{completed.length}</h2><p>Completed</p></div>
            </div>

            <div className="dashboard-tabs">
                <button className={tab === "appointments" ? "active" : ""} onClick={() => setTab("appointments")}>Appointments</button>
                <button className={tab === "availability" ? "active" : ""} onClick={() => setTab("availability")}>Availability</button>
                <button className={tab === "profile" ? "active" : ""} onClick={() => setTab("profile")}>Profile</button>
            </div>

            {tab === "appointments" && (
                <div className="dashboard-panel">
                    {appointments.length === 0 ? (
                        <p className="empty-text">No appointments yet.</p>
                    ) : (
                        <table className="appointments-table">
                            <thead>
                                <tr>
                                    <th>Patient</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Queue #</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map((a) => (
                                    <tr key={a._id}>
                                        <td>{a.patientId?.firstName}</td>
                                        <td>{a.appointmentDate}</td>
                                        <td>{a.startTime} - {a.endTime}</td>
                                        <td>{a.queuePosition}</td>
                                        <td><span className={`status-badge status-${a.status.toLowerCase()}`}>{a.status}</span></td>
                                        <td className="action-cell">
                                            {a.status === "PENDING" && (
                                                <>
                                                    <button className="accept-btn" onClick={() => updateAppointmentStatus(a._id, "accept")}>Accept</button>
                                                    <button className="reject-btn" onClick={() => updateAppointmentStatus(a._id, "reject")}>Reject</button>
                                                </>
                                            )}
                                            {a.status === "ACCEPTED" && (
                                                <button className="complete-btn" onClick={() => updateAppointmentStatus(a._id, "complete")}>Complete</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {tab === "availability" && (
                <div className="dashboard-panel">
                    {availability.map((slot, index) => (
                        <div className="availability-row" key={index}>
                            <select value={slot.day} onChange={(e) => updateAvailabilityRow(index, "day", e.target.value)}>
                                {DAYS.map((day) => <option key={day} value={day}>{day}</option>)}
                            </select>
                            <input type="time" value={slot.startTime} onChange={(e) => updateAvailabilityRow(index, "startTime", e.target.value)} />
                            <span>to</span>
                            <input type="time" value={slot.endTime} onChange={(e) => updateAvailabilityRow(index, "endTime", e.target.value)} />
                            <button className="reject-btn" onClick={() => removeAvailabilityRow(index)}>Remove</button>
                        </div>
                    ))}

                    <div className="availability-actions">
                        <button className="secondary-btn" onClick={addAvailabilityRow}>+ Add Availability</button>
                        <button className="accept-btn" onClick={saveAvailability}>Save Availability</button>
                    </div>
                </div>
            )}

            {tab === "profile" && profile && (
                <form className="dashboard-panel profile-form" onSubmit={saveProfile}>
                    <div className="form_row">
                        <label>Name</label>
                        <input value={profile.firstName || ""} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} />
                    </div>
                    <div className="form_row">
                        <label>Specialization</label>
                        <input value={profile.specialization || ""} onChange={(e) => setProfile({ ...profile, specialization: e.target.value })} />
                    </div>
                    <div className="form_row">
                        <label>Qualification</label>
                        <input value={profile.qualification || ""} onChange={(e) => setProfile({ ...profile, qualification: e.target.value })} />
                    </div>
                    <div className="form_row">
                        <label>Experience (years)</label>
                        <input type="number" value={profile.experience || ""} onChange={(e) => setProfile({ ...profile, experience: Number(e.target.value) })} />
                    </div>
                    <div className="form_row">
                        <label>Hospital</label>
                        <input value={profile.hospitalName || ""} onChange={(e) => setProfile({ ...profile, hospitalName: e.target.value })} />
                    </div>
                    <div className="form_row">
                        <label>Location</label>
                        <input value={profile.location || ""} onChange={(e) => setProfile({ ...profile, location: e.target.value })} />
                    </div>
                    <div className="form_row">
                        <label>Address</label>
                        <input value={profile.address || ""} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
                    </div>
                    <div className="form_row">
                        <label>Consultation Fee</label>
                        <input type="number" value={profile.consultationFee || 0} onChange={(e) => setProfile({ ...profile, consultationFee: Number(e.target.value) })} />
                    </div>
                    <div className="form_row">
                        <label>About</label>
                        <textarea value={profile.about || ""} onChange={(e) => setProfile({ ...profile, about: e.target.value })} rows="4" />
                    </div>

                    <button type="submit" className="accept-btn">Save Profile</button>
                </form>
            )}
        </div>
    );
};

export default DoctorDashboard;
