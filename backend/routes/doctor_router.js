const express = require("express");
const Doctor = require("../models/doctors");
const { requireDoctor } = require("../middleware/auth");

const doctorRouter = express.Router();

///////////////////////////////////////////////////////////

doctorRouter.get("/register", (req, res) => {
    res.render("doctor-register.ejs", {
        error: ""
    });
});


///////////////////////////////////////////////////////////

doctorRouter.post("/register", async (req, res) => {

    try {

        const {
            firstName,
            email,
            password,
            phone,
            specialization,
            qualification,
            experience,
            hospitalName,
            address
        } = req.body;

        const existingDoctor = await Doctor.findOne({ email });

        if (existingDoctor) {
            return res.json({
            success : false ,
            message : "user exist",
        });
        }

       const doctor = await Doctor.create({
            firstName,
            email,
            password,
            phone,
            specialization,
            qualification,
            experience,
            hospitalName,
            address
            });


        return res.json({
            success : true ,
            message : "user created",
        });

    } catch (error) {
            console.log("DOCTOR CREATE ERROR:", error.message);

            return res.json({
                success: false,
                message: error.message,
            });
}
});


///////////////////////////////////////////////////////////

doctorRouter.get("/enter", (req, res) => {
    res.render("doctor-enter.ejs", {
        error: ""
    });
});


///////////////////////////////////////////////////////////

doctorRouter.post("/enter", async (req, res) => {

    try {

        const { email, password } = req.body;

        const token =
            await Doctor.verifyDoctorAndCreateToken(
                email,
                password
            );

        return res
            .cookie("doctorToken", token, {
                httpOnly: true,
                secure: true,
                sameSite: "none",
            })
            .json({
                success: true,
                message: "Entry Successfull"
            });

    } catch (error) {

        return res.json({
            success: false,
            message: "Incorrect Email or Password"
        });
    }
});

doctorRouter.post("/home", async (req, res) => {
  try {
    const { doctor } = req.body;

    const allDoctors = await Doctor.find({
      specialization: doctor
    });

    return res.json({
      success: true,
      doctors: allDoctors
    });

  } catch (error) {
    return res.json({
      success: false,
      message: error.message
    });
  }
});


doctorRouter.get("/getdata/:id", async (req, res) => {
     try {
            const id = req.params.id;
    
            const doctors = await Doctor.findOne({
                _id : id 
            });
    
            if (!doctors) {
                return res.status(404).json({
                    success: false,
                    message: "Doctor not found"
                });
            }
    
            return res.status(200).json({
                success: true,
                doctors
            });
    
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message,
            });
        }
});
///////////////////////////////////////////////////////////

doctorRouter.post("/logout", (req, res) => {
    return res.clearCookie("doctorToken").json({ success: true, message: "Logged out" });
});

///////////////////////////////////////////////////////////
// public list of all verified doctors, used on the home page /
// the "find a doctor" listing page

doctorRouter.get("/all", async (req, res) => {
    try {
        const doctors = await Doctor.find({ status: "VERIFIED" }).select("-password");

        return res.status(200).json({
            success: true,
            doctors
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

///////////////////////////////////////////////////////////
// doctor's own profile, used by the doctor dashboard

doctorRouter.get("/profile", requireDoctor, async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.doctor._id).select("-password");

        if (!doctor) {
            return res.status(404).json({ success: false, message: "Doctor not found" });
        }

        return res.status(200).json({ success: true, doctor });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////
// doctor updates their own profile, cannot touch anyone else's

doctorRouter.patch("/profile", requireDoctor, async (req, res) => {
    try {
        const {
            firstName,
            specialization,
            qualification,
            experience,
            hospitalName,
            location,
            address,
            about,
            consultationFee,
            phone
        } = req.body;

        const doctor = await Doctor.findByIdAndUpdate(
            req.doctor._id,
            {
                firstName,
                specialization,
                qualification,
                experience,
                hospitalName,
                location,
                address,
                about,
                consultationFee,
                phone
            },
            { new: true, runValidators: true }
        ).select("-password");

        if (!doctor) {
            return res.status(404).json({ success: false, message: "Doctor not found" });
        }

        return res.status(200).json({ success: true, message: "Profile updated", doctor });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////
// doctor's own availability

doctorRouter.get("/availability", requireDoctor, async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.doctor._id).select("availability");

        if (!doctor) {
            return res.status(404).json({ success: false, message: "Doctor not found" });
        }

        return res.status(200).json({ success: true, availability: doctor.availability });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////
// replaces the doctor's whole availability list (add/update/remove
// are all done from the frontend by editing this list and saving it)

doctorRouter.patch("/availability", requireDoctor, async (req, res) => {
    try {
        const { availability } = req.body;

        if (!Array.isArray(availability)) {
            return res.status(400).json({ success: false, message: "availability must be an array" });
        }

        for (const slot of availability) {
            if (!slot.day || !slot.startTime || !slot.endTime) {
                return res.status(400).json({ success: false, message: "Each availability entry needs a day, startTime and endTime" });
            }
        }

        const doctor = await Doctor.findByIdAndUpdate(
            req.doctor._id,
            { availability },
            { new: true, runValidators: true }
        ).select("availability");

        return res.status(200).json({ success: true, message: "Availability updated", availability: doctor.availability });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////

module.exports = doctorRouter;