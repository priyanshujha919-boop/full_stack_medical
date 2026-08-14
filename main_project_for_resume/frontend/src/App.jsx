import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useContext } from "react";
import LoginFormUser from "./components_login/EnterUser.jsx";
import SignupFormUser from "./signupComponents/RegisterUser.jsx";
import Body from "./bodyUser/Main.jsx";
import SignupFormDoctor from "./signupComponents/RegisterDoctor.jsx";
import LoginFormDoctor from "./components_login/EnterDoctor.jsx";
import UserDoctor from "./bodyUser/userDoctor.jsx";
import DoctorList from "./bodyUser/doctors.jsx";
import DoctorPage from "./bodyUser/doctorPage.jsx";
import { DoctorContext } from "./bodyUser/context.jsx";
import UserAppointmentPage from "./bodyUser/appointments.jsx";
import Home from "./bodyUser/Home.jsx";
import About from "./bodyUser/About.jsx";
import Contact from "./bodyUser/Contact.jsx";
import DoctorDashboard from "./bodyUser/DoctorDashboard.jsx";
import AdminLogin from "./bodyUser/AdminLogin.jsx";
import AdminDashboard from "./bodyUser/AdminDashboard.jsx";

function App() {

  const context = useContext(DoctorContext);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/user/login" element={<LoginFormUser />} />
        <Route path="/user/signup" element={<SignupFormUser />} />
        <Route path="/user/body" element={<Body />} />
        <Route path="/user/doctors" element={<UserDoctor />} />
        <Route path="/user/doctors/:type" element={<DoctorList />} />
        <Route path="/user/doctors/:type/:doctorId" element={<DoctorPage />} />
        <Route path="/user/appointments" element={<UserAppointmentPage />} />

        <Route path="/doctor/signup" element={<SignupFormDoctor />} />
        <Route path="/doctor/login" element={<LoginFormDoctor />} />
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
