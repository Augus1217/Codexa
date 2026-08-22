const { generateDescriptionDraft } = require("../services/description.service");
const { handleRouteError } = require("../utils/handleRouteError");

async function generateDescription(req, res) {
  try {
    const { title } = req.body;

    // Validate title presence
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "A title is required before CodeSarthi can generate a description."
      });
    }

    const trimmedTitle = title.trim();

    // Check for obviously unusable titles
    const weakTitles = ["fix", "bug", "problem", "update", "test", "asdf", "hello", "issue"];
    const isWeak = weakTitles.includes(trimmedTitle.toLowerCase()) || trimmedTitle.length < 5;

    // We still allow generation if the frontend sends `forceGenerate: true`,
    // but the frontend should ideally warn the user first.
    if (isWeak && !req.body.forceGenerate) {
      return res.status(400).json({
        success: false,
        isWeakTitle: true,
        error: "This title is too broad to generate a reliable engineering description. Try something more specific."
      });
    }

    // Call the Groq AI service
    const description = await generateDescriptionDraft(trimmedTitle);

    // Return the response following CodeSarthi API conventions
    res.status(200).json({
      success: true,
      data: {
        generationId: `gen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        description
      }
    });

  } catch (err) {
    // Check if the error is specifically related to the missing API key
    if (err.message && err.message.includes("GROQ_DESCRIPTION_API_KEY")) {
      return res.status(503).json({
        success: false,
        error: "Description generation is currently unavailable due to missing server configuration."
      });
    }

    // Pass other errors to standard route error handler
    return handleRouteError(err, res);
  }
}

module.exports = {
  generateDescription
};
