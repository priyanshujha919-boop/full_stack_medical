import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../api";
import "./adminDashboard.css";

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [tab, setTab] = useState("overview");
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadAll = async () => {
        try {
            const endpoints = [
                fetch(`${API_URL}/admin/dashboard`, { credentials: "include" }),
                fetch(`${API_URL}/admin/users`, { credentials: "include" }),
                fetch(`${API_URL}/admin/doctors`, { credentials: "include" }),
                fetch(`${API_URL}/admin/appointments`, { credentials: "include" }),
                fetch(`${API_URL}/admin/contact-messages`, { credentials: "include" }),
            ];

            const [statsRes, usersRes, doctorsRes, appointmentsRes, messagesRes] = await Promise.all(endpoints);

            if ([statsRes, usersRes, doctorsRes, appointmentsRes, messagesRes].some((r) => r.status === 401)) {
                navigate("/admin/login");
                return;
            }

            const statsData = await statsRes.json();
            const usersData = await usersRes.json();
            const doctorsData = await doctorsRes.json();
            const appointmentsData = await appointmentsRes.json();
            const messagesData = await messagesRes.json();

            setStats(statsData.stats);
            setUsers(usersData.users);
            setDoctors(doctorsData.doctors);
            setAppointments(appointmentsData.appointments);
            setMessages(messagesData.messages);
        } catch (err) {
            setError(err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAll();
    }, []);

    const verifyDoctor = async (id) => {
        await fetch(`${API_URL}/admin/doctors/${id}/verify`, { method: "PATCH", credentials: "include" });
        await loadAll();
    };

    const rejectDoctor = async (id) => {
        await fetch(`${API_URL}/admin/doctors/${id}/reject`, { method: "PATCH", credentials: "include" });
        await loadAll();
    };

    if (loading) return <div className="loading">Loading...</div>;
    if (error) return <div className="loading">{error}</div>;

    return (
        <div className="admin-dashboard">
            <h2>Admin Dashboard</h2>

            <div className="dashboard-stats">
                <div className="stat-card"><h2>{stats.totalUsers}</h2><p>Total Users</p></div>
                <div className="stat-card"><h2>{stats.totalDoctors}</h2><p>Total Doctors</p></div>
                <div className="stat-card"><h2>{stats.totalAppointments}</h2><p>Total Appointments</p></div>
                <div className="stat-card"><h2>{stats.pendingDoctorApprovals}</h2><p>Pending Approvals</p></div>
            </div>

            <div className="dashboard-tabs">
                <button className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}>Users</button>
                <button className={tab === "doctors" ? "active" : ""} onClick={() => setTab("doctors")}>Doctors</button>
                <button className={tab === "appointments" ? "active" : ""} onClick={() => setTab("appointments")}>Appointments</button>
                <button className={tab === "messages" ? "active" : ""} onClick={() => setTab("messages")}>Contact Messages</button>
            </div>

            {tab === "users" && (
                <div className="dashboard-panel">
                    <table className="admin-table">
                        <thead><tr><th>Name</th><th>Email</th><th>Location</th></tr></thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u._id}><td>{u.firstName}</td><td>{u.email}</td><td>{u.location}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {tab === "doctors" && (
                <div className="dashboard-panel">
                    <table className="admin-table">
                        <thead><tr><th>Name</th><th>Specialization</th><th>Hospital</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            {doctors.map((d) => (
                                <tr key={d._id}>
                                    <td>{d.firstName}</td>
                                    <td>{d.specialization}</td>
                                    <td>{d.hospitalName}</td>
                                    <td><span className={`status-badge status-${d.status.toLowerCase()}`}>{d.status}</span></td>
                                    <td className="action-cell">
                                        {d.status !== "VERIFIED" && <button className="accept-btn" onClick={() => verifyDoctor(d._id)}>Verify</button>}
                                        {d.status !== "REJECTED" && <button className="reject-btn" onClick={() => rejectDoctor(d._id)}>Reject</button>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {tab === "appointments" && (
                <div className="dashboard-panel">
                    <table className="admin-table">
                        <thead><tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th></tr></thead>
                        <tbody>
                            {appointments.map((a) => (
                                <tr key={a._id}>
                                    <td>{a.patientId?.firstName}</td>
                                    <td>Dr. {a.doctorId?.firstName}</td>
                                    <td>{a.appointmentDate}</td>
                                    <td>{a.startTime} - {a.endTime}</td>
                                    <td><span className={`status-badge status-${a.status.toLowerCase()}`}>{a.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {tab === "messages" && (
                <div className="dashboard-panel">
                    <table className="admin-table">
                        <thead><tr><th>Name</th><th>Email</th><th>Subject</th><th>Message</th></tr></thead>
                        <tbody>
                            {messages.map((m) => (
                                <tr key={m._id}>
                                    <td>{m.name}</td>
                                    <td>{m.email}</td>
                                    <td>{m.subject}</td>
                                    <td>{m.message}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
