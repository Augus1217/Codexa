const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { userAuth } = require('../middlewares/userAuth');
const { generateDescription } = require('../controllers/description.controller');
const { improveTitle } = require('../controllers/title.controller');

// Rate limiter for description generation to prevent AI API abuse
const generateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 generation requests per windowMs
  message: { 
    success: false,
    error: 'Description generation is temporarily unavailable because too many generation requests were made. Please wait.' 
  }
});

// Protect all description generation routes with authentication
router.use(userAuth);

router.post('/generate-description', generateLimiter, generateDescription);

// Rate limiter for title improvement
const improveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // limit each IP to 30 requests per windowMs
  message: { 
    success: false,
    error: 'Title improvement is temporarily unavailable due to rate limits. Please wait.' 
  }
});

router.post('/improve-title', improveLimiter, improveTitle);

module.exports = router;
