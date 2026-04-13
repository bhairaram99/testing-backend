const express = require("express");
const router = express.Router();
const {
  registerUser,
  getAllRegistrations,
  updateRegistration,
  deleteRegistration,
} = require("../controllers/registrationController");

// POST /api/register  — save a new registration
router.post("/register", registerUser);

// GET  /api/registrations — list all registrations (admin)
router.get("/registrations", getAllRegistrations);

// PUT  /api/registrations/:id — update a registration (admin)
router.put("/registrations/:id", updateRegistration);

// DELETE /api/registrations/:id — delete a registration (admin)
router.delete("/registrations/:id", deleteRegistration);

module.exports = router;
