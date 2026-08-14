import React , {useContext}from "react";
import NavBar from "./nav";
import Footer from "./Footer";
import "./userDoctor.css";
import { useNavigate  } from "react-router-dom";
import { DoctorContext } from "./context";
import { API_URL } from "../api";

const UserDoctor = () => {
    const doctorContext = useContext(DoctorContext);
    const navigate = useNavigate();

    const doctors = [
        "Cardiologist",
        "Neurologist",
        "Orthopedic",
        "Dermatologist",
        "Pediatrician"
    ];

    

    return (
        <div className="userDoctor">
            <NavBar />

            <div className="doctor-container">
                <h1>Find Your Specialist</h1>
                <p>
                    Choose the type of doctor you would like to consult with.
                </p>

                <div className="doctor-grid">
                    {doctors.map((doctor, index) => (
                        <div className="doctor-card" key={index} >
                            <h3>{doctor}</h3>
                            <button value={doctor} onClick={

                                async ()=>{

                                    const response = await fetch(`${API_URL}/doctor/home`, {
                                    method: "POST",
                                    headers: {
                                        "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({ doctor: doctor }),
                                    });

                                    const returnData = await response.json();
                                    console.log(returnData);
                                    doctorContext.setGetDoc(returnData.doctors);
                                    doctorContext.setType(doctor);
                                    navigate(`/user/doctors/${doctor}`);
                                }

                            }>Book Appointment</button>
                        </div>
                    ))}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default UserDoctor;