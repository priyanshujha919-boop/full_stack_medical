import React, { useContext, useEffect, useState } from "react";
import { DoctorContext } from "./context";
import { useNavigate, useParams } from "react-router-dom";
import { API_URL } from "../api";
import NavBar from "./nav";
import Footer from "./Footer";
import "./doctorList.css";

// turns "10:00" -> minutes, so we can build 30 min slots between a start
// and end time
function timeToMinutes(time) {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
}

function minutesToTime(mins) {
    const h = String(Math.floor(mins / 60)).padStart(2, "0");
    const m = String(mins % 60).padStart(2, "0");
    return `${h}:${m}`;
}

function buildSlotsForDay(availability, dayName) {
    const dayAvailability = availability.find((slot) => slot.day === dayName);
    if (!dayAvailability) return [];

    const slots = [];
    let start = timeToMinutes(dayAvailability.startTime);
    const end = timeToMinutes(dayAvailability.endTime);

    while (start + 30 <= end) {
        slots.push({ startTime: minutesToTime(start), endTime: minutesToTime(start + 30) });
        start += 30;
    }

    return slots;
}

const DoctorPage = () => {
    const context = useContext(DoctorContext);
    const navigate = useNavigate();
    const { doctorId } = useParams();

    const [doctor, setDoctor] = useState(null);
    const [selectedDate, setSelectedDate] = useState("");
    const [availableSlots, setAvailableSlots] = useState([]);
    const [bookedTimes, setBookedTimes] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [reason, setReason] = useState("");
    const [consultationType, setConsultationType] = useState("In-Person");
    const [status, setStatus] = useState({ loading: true, error: "" });
    const [booking, setBooking] = useState(false);

    // if the page was reloaded, context.doctorInUse will be empty, so we
    // fetch the doctor fresh from the backend using the id in the URL
    useEffect(() => {
        const loadDoctor = async () => {
            if (context.doctorInUse && context.doctorInUse._id === doctorId) {
                setDoctor(context.doctorInUse);
                setStatus({ loading: false, error: "" });
                return;
            }

            try {
                const response = await fetch(`${API_URL}/doctor/getdata/${doctorId}`);
                const data = await response.json();

                if (!data.success) throw new Error(data.message || "Doctor not found");

                setDoctor(data.doctors);
                context.setDoctorInUse(data.doctors);
                setStatus({ loading: false, error: "" });
            } catch (error) {
                setStatus({ loading: false, error: error.message });
            }
        };

        loadDoctor();
    }, [doctorId]);

    // whenever the date changes, work out which slots exist that day and
    // which ones are already booked
    useEffect(() => {
        const loadSlotsForDate = async () => {
            if (!doctor || !selectedDate) return;

            const dayName = new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" });
            const slots = buildSlotsForDay(doctor.availability || [], dayName);
            setAvailableSlots(slots);
            setSelectedSlot(null);

            if (slots.length === 0) return;

            const response = await fetch(`${API_URL}/appointments/booked-slots?doctorId=${doctor._id}&date=${selectedDate}`);
            const data = await response.json();
            setBookedTimes(data.bookedTimes || []);
        };

        loadSlotsForDate();
    }, [selectedDate, doctor]);

    const BookingDoctor = async () => {
        if (!selectedSlot) {
            alert("Please select a time slot first.");
            return;
        }

        setBooking(true);

        try {
            const response = await fetch(`${API_URL}/appointments`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    doctorId: doctor._id,
                    appointmentDate: selectedDate,
                    startTime: selectedSlot.startTime,
                    endTime: selectedSlot.endTime,
                    reason,
                    consultationType,
                }),
            });

            const data = await response.json();

            if (!data.success) throw new Error(data.message || "Could not book appointment");

            alert(`Appointment booked! Your queue position is ${data.appointment.queuePosition}.`);
            navigate("/user/appointments");
        } catch (error) {
            alert(error.message || "Failed to book appointment. Please try again.");
        } finally {
            setBooking(false);
        }
    };

    if (status.loading) {
        return (
            <div>
                <NavBar />
                <div className="loading">Loading...</div>
            </div>
        );
    }

    if (status.error || !doctor) {
        return (
            <div>
                <NavBar />
                <div className="loading">{status.error || "Something went wrong"}</div>
            </div>
        );
    }

    const {
        firstName,
        qualification,
        specialization,
        hospitalName,
        experience,
        location,
        address,
        email,
        phone,
        about,
        consultationFee,
        availability
    } = doctor;

    // smallest date the patient can pick is today
    const todayStr = new Date().toISOString().split("T")[0];

    return (
        <div>
            <NavBar />

            <div style={styles.container}>
                <header style={styles.header}>
                    <h1 style={styles.name}>Dr. {firstName}</h1>
                    <p style={styles.subtitle}>
                        {qualification ? qualification.toUpperCase() : ""} — {specialization}
                    </p>
                    <p style={styles.hospital}>@{hospitalName}</p>
                </header>

                <hr style={styles.divider} />

                <div style={styles.grid}>
                    <div style={styles.card}>
                        <h3>Experience</h3>
                        <p>{experience} Years Professional Practice</p>
                    </div>
                    <div style={styles.card}>
                        <h3>Region</h3>
                        <p>{location}</p>
                    </div>
                </div>

                {about ? (
                    <section style={styles.section}>
                        <h2>About</h2>
                        <p>{about}</p>
                    </section>
                ) : null}

                <section style={styles.section}>
                    <h2>Practice Information</h2>
                    <div style={styles.infoRow}>
                        <strong>Clinic Address:</strong> <span>{address}</span>
                    </div>
                    {consultationFee ? (
                        <div style={styles.infoRow}>
                            <strong>Consultation Fee:</strong> <span>Rs. {consultationFee}</span>
                        </div>
                    ) : null}
                </section>

                <section style={styles.section}>
                    <h2>Contact & Communication</h2>
                    <div style={styles.infoRow}>
                        <strong>Email Address:</strong> <span>{email}</span>
                    </div>
                    <div style={styles.infoRow}>
                        <strong>Phone Number:</strong> <span>{phone}</span>
                    </div>
                </section>

                <section style={styles.section}>
                    <h2>Book An Appointment</h2>

                    {!availability || availability.length === 0 ? (
                        <p>This doctor hasn't set their availability yet. Please check back later.</p>
                    ) : (
                        <>
                            <div style={styles.formRow}>
                                <label>Select Date</label>
                                <input
                                    type="date"
                                    min={todayStr}
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    style={styles.input}
                                />
                            </div>

                            {selectedDate && availableSlots.length === 0 && (
                                <p>Doctor is not available on this day. Please pick another date.</p>
                            )}

                            {availableSlots.length > 0 && (
                                <div style={styles.slotGrid}>
                                    {availableSlots.map((slot) => {
                                        const isTaken = bookedTimes.includes(slot.startTime);
                                        const isSelected = selectedSlot && selectedSlot.startTime === slot.startTime;

                                        return (
                                            <button
                                                key={slot.startTime}
                                                disabled={isTaken}
                                                onClick={() => setSelectedSlot(slot)}
                                                style={{
                                                    ...styles.slotButton,
                                                    ...(isTaken ? styles.slotTaken : {}),
                                                    ...(isSelected ? styles.slotSelected : {}),
                                                }}
                                            >
                                                {slot.startTime}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            <div style={styles.formRow}>
                                <label>Consultation Type</label>
                                <select
                                    value={consultationType}
                                    onChange={(e) => setConsultationType(e.target.value)}
                                    style={styles.input}
                                >
                                    <option value="In-Person">In-Person</option>
                                    <option value="Online">Online</option>
                                </select>
                            </div>

                            <div style={styles.formRow}>
                                <label>Reason for Visit</label>
                                <textarea
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    placeholder="Briefly describe your symptoms or reason for the visit"
                                    style={{ ...styles.input, minHeight: "80px" }}
                                />
                            </div>

                            <div style={styles.ButtonHolder}>
                                <button
                                    type="button"
                                    style={styles.appointmentButton}
                                    onClick={BookingDoctor}
                                    disabled={booking}
                                >
                                    {booking ? "Booking..." : "Book An Appointment"}
                                </button>
                            </div>
                        </>
                    )}
                </section>
            </div>

            <Footer />
        </div>
    );
};

const styles = {
    ButtonHolder : {
        width : "100%",
        display : "flex",
        justifyContent : "center",
    },
    appointmentButton: {
        backgroundColor: "#3182ce",
        color: "#fff",
        border: "none",
        padding: "12px 24px",
        fontSize: "1rem",
        fontWeight: "bold",
        borderRadius: "6px",
        cursor: "pointer",
        transition: "background-color 0.2s ease",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
    },
    container: {
        maxWidth: "800px",
        margin: "40px auto",
        padding: "20px",
        fontFamily: "system-ui, sans-serif",
        color: "#333",
        lineHeight: "1.6"
    },
    header: {
        marginBottom: "20px"
    },
    name: {
        fontSize: "2.5rem",
        color: "#1a365d",
        margin: "0 0 5px 0",
        textTransform: "capitalize"
    },
    subtitle: {
        fontSize: "1.2rem",
        color: "#4a5568",
        margin: "0 0 5px 0"
    },
    hospital: {
        fontSize: "1.1rem",
        color: "#3182ce",
        fontWeight: "bold",
        margin: 0,
        textTransform: "capitalize"
    },
    divider: {
        border: "0",
        height: "1px",
        background: "#e2e8f0",
        margin: "20px 0"
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "20px",
        marginBottom: "30px"
    },
    card: {
        background: "#f7fafc",
        padding: "15px",
        borderRadius: "8px",
        border: "1px solid #edf2f7"
    },
    section: {
        marginBottom: "25px",
        background: "#fff",
        padding: "20px",
        borderRadius: "8px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
    },
    infoRow: {
        display: "flex",
        justifyContent: "space-between",
        padding: "10px 0",
        borderBottom: "1px solid #f7fafc"
    },
    formRow: {
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        marginBottom: "16px"
    },
    input: {
        padding: "10px",
        border: "1px solid #d1d5db",
        borderRadius: "8px",
        fontSize: "14px",
        fontFamily: "inherit"
    },
    slotGrid: {
        display: "flex",
        flexWrap: "wrap",
        gap: "10px",
        marginBottom: "16px"
    },
    slotButton: {
        padding: "10px 14px",
        borderRadius: "8px",
        border: "1px solid #3182ce",
        background: "white",
        color: "#3182ce",
        cursor: "pointer",
        fontWeight: 600
    },
    slotSelected: {
        background: "#3182ce",
        color: "white"
    },
    slotTaken: {
        opacity: 0.4,
        cursor: "not-allowed",
        borderColor: "#cbd5e0",
        color: "#a0aec0"
    }
};

export default DoctorPage;
