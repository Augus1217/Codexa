const express = require("express");
const router = express.Router();
const { generateTTS } = require("../controllers/tts.controller");
const { userAuth } = require("../middlewares/userAuth");

// You might want to protect this endpoint with userAuth or similar authentication
router.post("/shastra/tts", userAuth, generateTTS);

module.exports = router;
