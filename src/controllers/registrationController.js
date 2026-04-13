const Registration = require("../models/Registration");
const { google } = require("googleapis");

const syncToGoogleSheets = async (data) => {
  try {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_SHEET_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_SHEET_PRIVATE_KEY.replace(/\\n/g, "\n"),
      },
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const sheets = google.sheets({ version: "v4", auth });
    const spreadsheetId = process.env.GOOGLE_SHEET_SPREADSHEET_ID;

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: "Sheet1!A:E",
      valueInputOption: "USER_ENTERED",
      resource: {
        values: [
          [
            data.name,
            data.phone,
            data.city,
            data.description,
            new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
          ],
        ],
      },
    });
    console.log("Data synced to Google Sheets");
  } catch (error) {
    console.error("Google Sheets sync error:", error);
  }
};

/**
 * POST /api/register
 * Save a new workshop registration to MongoDB and Google Sheets
 */
const registerUser = async (req, res) => {
  try {
    const { name, phone, city, description } = req.body;

    // Basic presence check
    if (!name || !phone || !city || !description) {
      return res.status(400).json({
        success: false,
        message: "All fields (name, phone, city, description) are required.",
      });
    }

    // Save to database
    const registration = await Registration.create({ name, phone, city, description });

    // Sync to Google Sheets
    await syncToGoogleSheets({ name, phone, city, description });

    // Build WhatsApp deep-link
    const whatsappNumber = process.env.WHATSAPP_NUMBER || "919999999999";
    const whatsappMessage = encodeURIComponent(
      `Hi! I just registered for the 7-Day Market Learning Workshop.\n\nName: ${name}\nPhone: ${phone}\nCity: ${city}\nDescription: ${description}`
    );
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

    return res.status(201).json({
      success: true,
      message: "Registration successful!",
      data: {
        id: registration._id,
        name: registration.name,
        phone: registration.phone,
        city: registration.city,
        description: registration.description,
        registeredAt: registration.createdAt,
      },
      whatsappUrl,
    });
  } catch (error) {
    // Mongoose validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
    }

    console.error("Registration error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error. Please try again later.",
    });
  }
};

/**
 * GET /api/registrations
 * Fetch all registrations (admin use)
 */
const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations,
    });
  } catch (error) {
    console.error("Fetch registrations error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

module.exports = { registerUser, getAllRegistrations };
