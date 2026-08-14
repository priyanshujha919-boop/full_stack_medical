import React,{useState} from "react";
import { useNavigate } from "react-router-dom";
import image from '../assets/image.png'
import { API_URL } from '../api'

const LoginFormDoctor = () =>{

        const navigate = useNavigate();
      const [password, setPassword] = useState("");
      const [Email, setEmail] = useState("");
      const [data , setData] = useState({});
      const [loading, setLoading] = useState(false);

    const dataSending = async () => {
        setLoading(true);
        setData({});
        try {
            const formData = {
                email: Email,
                password: password,
            };

            const response = await fetch(`${API_URL}/doctor/enter`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify(formData),
            });

            const returnData = await response.json();
            setData(returnData);

            if (returnData.success) {
                navigate("/doctor/dashboard");
            }
        } catch (err) {
            console.error("Login error:", err);
            setData({ success: false, message: "Cannot reach server. Please try again." });
        } finally {
            setLoading(false);
        }
    };



    return(
        <div className="main_container">
            <div className="form_data">
                {
                data.message && (data.success
                    ? <p>Entry was successful</p>
                    : <p>{data.message}</p>)
                }        
            <h2 style={{ textAlign: "center" }}>DOCTOR - ENTER</h2>

                    <div className="form_row">
                        <label>E-Mail</label>
                        <input type="email" name="email" placeholder="Enter Email"  value={Email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    
                    <div className="form_row">   
                        <label>Password</label>
                        <input  type="password" name="password"  placeholder="Enter Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>

            <button onClick={dataSending} disabled={loading}>
                {loading ? "Please wait..." : "ENTER"}
            </button>
            </div>

            <div className="image_part">
                <img src={image} alt="image" />
            </div>
    </div>
    )
}

export default LoginFormDoctor