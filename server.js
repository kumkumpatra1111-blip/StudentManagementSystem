const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

// Middleware to parse form data
app.use(express.urlencoded({ extended: true }));

// Set template engine
app.set("view engine", "ejs");

// 1. Database Schema & Model
const studentSchema = new mongoose.Schema({
    name: String,
    roll: String,
    course: String
});
const Student = mongoose.model("Student", studentSchema);

// 2. Main Dashboard Route
app.get("/", async (req, res) => {
    try {
        const students = await Student.find({});
        let editStudent = null;

        if (req.query.editId) {
            editStudent = await Student.findById(req.query.editId);
        }

        res.render("index", { students: students, editStudent: editStudent });
    } catch (err) {
        console.log("Error fetching students:", err);
        res.status(500).send("Error loading dashboard data.");
    }
});

// 3. Add New Student Route
app.post("/add-student", async (req, res) => {
    const { name, roll, course } = req.body;
    try {
        const newStudent = new Student({ name, roll, course });
        await newStudent.save();
        res.redirect("/");
    } catch (err) {
        res.status(500).send("Error saving student to database.");
    }
});

// 4. Update Existing Student Route
app.post("/update-student/:id", async (req, res) => {
    const { name, roll, course } = req.body;
    try {
        await Student.findByIdAndUpdate(req.params.id, { name, roll, course });
        res.redirect("/");
    } catch (err) {
        res.status(500).send("Error updating student records.");
    }
});

// 5. Delete Student Route
app.post("/delete-student/:id", async (req, res) => {
    try {
        await Student.findByIdAndDelete(req.params.id);
        res.redirect("/");
    } catch (err) {
        res.status(500).send("Error deleting student from database.");
    }
});

// 6. Connect to DB and then start Express App
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
      console.log("✅ MongoDB Connected Successfully!");
      app.listen(PORT, () => {
          console.log(`🚀 Server is fully active on http://localhost:${PORT}`);
      });
  })
  .catch(err => {
      console.log("❌ MongoDB Connection Failure:", err);
  });