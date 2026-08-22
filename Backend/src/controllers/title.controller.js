const { improveTitleDraft } = require("../services/title.service");
const { handleRouteError } = require("../utils/handleRouteError");

async function improveTitle(req, res) {
  try {
    const { title, context, type, projectId } = req.body;

    // Validate inputs
    if (!title || typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "Title is required for improvement."
      });
    }

    if (title.trim().length > 200) {
      return res.status(400).json({
        success: false,
        error: "Title is too long to improve. Maximum 200 characters allowed."
      });
    }

    // Call service to generate improved title
    const improvementData = await improveTitleDraft(
      title.trim(),
      context?.trim() || "",
      type?.trim() || "",
      projectId?.trim() || ""
    );

    return res.status(200).json({
      success: true,
      data: improvementData
    });
  } catch (err) {
    console.error("Error in title improvement controller:", err);

    // Provide specific message if API key is missing
    if (err.message && err.message.includes("GROQ_DESCRIPTION_API_KEY")) {
      return res.status(503).json({
        success: false,
        error: "Title improvement is currently unavailable due to missing server configuration."
      });
    }

    return handleRouteError(err, res);
  }
}

module.exports = {
  improveTitle
};
