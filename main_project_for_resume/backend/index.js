require("dotenv").config();

const express = require("express");
const app = express();
const connect = require("./connection");
const path = require("path");
const PORT = process.env.PORT || 8000;
const cors = require("cors");
const cokieParser = require("cookie-parser");

app.use(cokieParser());

app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  credentials: true
}));

app.use(express.json());

//Middlewares hai 

app.use(express.urlencoded({ extended: true }));


//ejs ko as view daal rahe hain
app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

// yhan pe rotes laa rahe hain

const userRouter = require("./routes/user");
const doctorRouter = require("./routes/doctor_router");
const appointmentRouter = require("./routes/appointments");
const contactRouter = require("./routes/contact");
const adminRouter = require("./routes/admin");

// using the routers

app.use("/user" , userRouter);
app.use("/doctor", doctorRouter);
app.get("/home" , (req,res) => {res.render("home.ejs")})
app.use("/appointments" , appointmentRouter);
app.use("/contact", contactRouter);
app.use("/admin", adminRouter);

// fallback error handler so internal errors never leak to the frontend
app.use((err, req, res, next) => {
  console.log("SERVER ERROR:", err.message);
  res.status(500).json({ success: false, message: "Something went wrong" });
});

connect(process.env.MONGO_URI)
  .then(() => console.log("Mongo Connected"))
  .catch((err) => console.log("Mongo Error:", err));


app.listen(PORT, () => {console.log(`Server Started at Port ${PORT}`);});
