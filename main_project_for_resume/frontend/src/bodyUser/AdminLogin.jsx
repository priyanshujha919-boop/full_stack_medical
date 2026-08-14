import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../api";
import image from "../assets/image.png";

const AdminLogin = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [data, setData] = useState({});

    const dataSending = async () => {
        const response = await fetch(`${API_URL}/admin/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ email, password }),
        });

        const returnData = await response.json();
        setData(returnData);

        if (returnData.success) {
            navigate("/admin/dashboard");
        }
    };

    return (
        <div className="main_container">
            <div className="form_data">
                {data.message && (data.success
                    ? <p>Entry was successful</p>
                    : <p>{data.message}</p>)
                }
                <h2 style={{ textAlign: "center" }}>ADMIN - ENTER</h2>

                <div className="form_row">
                    <label>E-Mail</label>
                    <input type="email" placeholder="Enter Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>

                <div className="form_row">
                    <label>Password</label>
                    <input type="password" placeholder="Enter Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>

                <button onClick={dataSending}> ENTER </button>
            </div>

            <div className="image_part">
                <img src={image} alt="image" />
            </div>
        </div>
    );
};

export default AdminLogin;
