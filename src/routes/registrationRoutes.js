const express = require("express");
const router = express.Router();
const {
  registerUser,
  getAllRegistrations,
} = require("../controllers/registrationController");

// POST /api/register  — save a new registration
router.post("/register", registerUser);

// GET  /api/registrations — list all registrations (admin)
router.get("/registrations", getAllRegistrations);

module.exports = router;
