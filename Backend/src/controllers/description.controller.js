const crypto = require("crypto");
const { generateDescriptionDraft } = require("../services/description.service");
const { handleRouteError } = require("../utils/handleRouteError");

const WEAK_TITLES = new Set(["fix", "bug", "problem", "update", "test", "asdf", "hello", "issue"]);
const MAX_TITLE_LENGTH = 200;

async function generateDescription(req, res) {
  try {
    const { title, forceGenerate, projectContext } = req.body;

    // Validate title presence
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "A title is required before Codexa can generate a description."
      });
    }

    const trimmedTitle = title.trim();

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      return res.status(400).json({
        success: false,
        error: `Title is too long to generate a description. Maximum ${MAX_TITLE_LENGTH} characters allowed.`
      });
    }

    // Check for obviously unusable titles
    const isWeak = WEAK_TITLES.has(trimmedTitle.toLowerCase()) || trimmedTitle.length < 5;

    // We still allow generation if the frontend sends `forceGenerate: true`,
    // but the frontend should ideally warn the user first.
    if (isWeak && !forceGenerate) {
      return res.status(400).json({
        success: false,
        isWeakTitle: true,
        error: "This title is too broad to generate a reliable engineering description. Try something more specific."
      });
    }

    const safeContext =
      projectContext && typeof projectContext === "object" && !Array.isArray(projectContext)
        ? {
            name: typeof projectContext.name === "string" ? projectContext.name.trim() : "",
            description:
              typeof projectContext.description === "string"
                ? projectContext.description.trim()
                : "",
            type: typeof projectContext.type === "string" ? projectContext.type.trim() : "",
          }
        : {};

    // Call the Groq AI service
    const description = await generateDescriptionDraft(trimmedTitle, safeContext);

    // Return the response following Codexa API conventions
    res.status(200).json({
      success: true,
      data: {
        generationId: `gen_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`,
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
