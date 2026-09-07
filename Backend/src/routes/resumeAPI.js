const express = require("express");
const { userAuth } = require("../middlewares/userAuth.js");
const ResumeProfileSchema = require("../models/ResumeProfileSchema.js");
const User = require("../models/user.js");
const { GoogleGenAI } = require("@google/genai");

class CareerIntelligenceService {
    constructor() {
        this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_RESUME_API_KEY });
        this.modelName = process.env.GEMINI_RESUME_MODEL || "gemini-3.6-flash";
    }

    calculateCompleteness(user, resume) {
        if (!resume) return { score: 0, timestamp: new Date(), explanation: { summary: '0% complete', strengths: [], weaknesses: [] } };

        const profileCompletenessItems = [
            { name: "Professional Identity", completed: !!(resume.header?.fname && resume.header?.email) },
            { name: "Skills", completed: resume.skills?.length > 0 },
            { name: "Projects", completed: resume.projects?.length > 0 },
            { name: "GitHub", completed: !!resume.header?.github },
            { name: "Target Role", completed: !!resume.header?.summaryTitle },
            { name: "Portfolio", completed: !!resume.header?.portfolio },
            { name: "Experience", completed: resume.experience?.length > 0 },
            { name: "Education", completed: resume.education?.length > 0 },
            { name: "Evidence-backed profile", completed: (resume.certifications?.length > 0 || resume.achievements?.length > 0) }
        ];

        const completedCount = profileCompletenessItems.filter(item => item.completed).length;
        const completenessScore = profileCompletenessItems.length > 0
            ? Math.round((completedCount / profileCompletenessItems.length) * 100)
            : 0;

        const strengths = profileCompletenessItems.filter(item => item.completed).map(item => item.name);
        const weaknesses = profileCompletenessItems.filter(item => !item.completed).map(item => item.name);

        return {
            score: completenessScore,
            timestamp: new Date(),
            explanation: {
                summary: `Your profile is ${completenessScore}% complete.`,
                strengths,
                weaknesses
            }
        };
    }

    async generateCareerIntelligence(user, resume) {
        const completeness = this.calculateCompleteness(user, resume);

        if (completeness.score < 90) {
            throw new Error(`Profile completeness is ${completeness.score}%. A minimum of 90% is required to generate Career Intelligence.`);
        }

        const context = {
            header: resume.header, skills: resume.skills, projects: resume.projects,
            experience: resume.experience, education: resume.education, certifications: resume.certifications,
            achievements: resume.achievements, languages: resume.languages, summaryBody: resume.summaryBody,
        };

        const systemInstruction = `
            SYSTEM ROLE: You are CodeSarthi Career Intelligence Engine.
            Your job is to evaluate a candidate's career readiness using ONLY the evidence supplied in the input JSON.
            You are NOT a hiring decision maker.
            Do not interpret the score as probability of employment.
            If evidence is missing, state that it is insufficient. DO NOT invent evidence.

            You must evaluate 6 dimensions:
            1. profileStrength: Measures quality, coherence, credibility, and evidence density.
            2. technicalReadiness: Measures demonstrated technical capability against the target role (header.summaryTitle).
            3. projectEvidence: Measures practical technical capability, ownership, complexity, and outcomes.
            4. interviewReadiness: Measures evidence suggesting preparedness.
            5. jobAlignment: Measures how closely the profile aligns with the target role.
            6. communication: Measures evidence of clear technical/professional communication.

            Return a strictly valid JSON matching this schema exactly:
            {
                "profileStrength": { "score": number, "definition": string, "inputSources": [string], "limitations": [string], "explanation": { "summary": string, "strengths": [string], "weaknesses": [string], "whyThisMatters": string, "recommendations": [string] } },
                "technicalReadiness": { ... }, "projectEvidence": { ... }, "interviewReadiness": { ... }, "jobAlignment": { ... }, "communication": { ... }
            }
        `;

        const response = await this.ai.models.generateContent({
            model: this.modelName,
            contents: JSON.stringify(context),
            config: { systemInstruction, responseMimeType: "application/json" }
        });

        let generatedData = JSON.parse(response.text);
        const timestamp = new Date();
        ['profileStrength', 'technicalReadiness', 'projectEvidence', 'interviewReadiness', 'jobAlignment', 'communication'].forEach(dim => {
            if (generatedData[dim]) generatedData[dim].timestamp = timestamp;
        });

        return { profileCompleteness: completeness, ...generatedData };
    }
}
const careerIntelligenceService = new CareerIntelligenceService();
const {
    validateHeaderData,
    validateSkillsData,
    validateProjectsData,
    validateExperienceData,
    validateEducationData,
    validateCertificatesData,
    validateAchievementsData,
    validateLanguagesData,
    validateSummaryBodyData
} = require("../utils/validation");

const resRouter = express.Router();

// ─── Shared Utilities ────────────────────────────────────────────────────────

const handleRouteError = (err, res) => {
    if (err.name === "ValidationError" || err.isCustomValidation) {
        return res.status(400).json({ success: false, message: err.message });
    }
    console.error(err);
    return res.status(500).json({ success: false, message: "Internal server error" });
};

// ─── Header ──────────────────────────────────────────────────────────────────

resRouter.post("/build-resume/header-info-save", userAuth, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }
        console.log("BODY:", req.body);
        console.log("USER:", req.user);
        validateHeaderData(req.body);

        const user = req.user;
        const {
            fname, lname, email, phone,
            summaryTitle,
            github, linkedin, portfolio,
            location, pincode,
        } = req.body;

        const headerData = {
            fname, lname, email, phone,
            summaryTitle,
            github, linkedin, portfolio,
            location, pincode,
        };

        let resume = await ResumeProfileSchema.findOne({ userId: user._id });

        if (!resume) {
            resume = new ResumeProfileSchema({ userId: user._id, header: headerData });
            await resume.save();
            return res.status(201).json({
                success: true,
                message: "Resume profile created",
                data: resume,
            });
        }

        resume.header = headerData;
        await resume.save();
        return res.status(200).json({
            success: true,
            message: "Header updated successfully",
            data: resume,
        });

    } catch (err) {
        return handleRouteError(err, res);
    }
});

// ─── Skills ──────────────────────────────────────────────────────────────────

resRouter.post("/build-resume/skills-info-save", userAuth, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }

        validateSkillsData(req.body);

        const user = req.user;
        const resume = await ResumeProfileSchema.findOne({ userId: user._id });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found. Please complete header info first.",
            });
        }

        resume.skills = req.body.skills;
        await resume.save();
        return res.status(200).json({
            success: true,
            message: "Skills updated successfully",
            data: resume,
        });

    } catch (err) {
        return handleRouteError(err, res);
    }
});

// ─── Projects ─────────────────────────────────────────────────────────────────

resRouter.post("/build-resume/project-info-save", userAuth, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }

        validateProjectsData(req.body);

        const user = req.user;
        const resume = await ResumeProfileSchema.findOne({ userId: user._id });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found. Please complete header info first.",
            });
        }

        resume.projects = req.body.projects;
        await resume.save();
        return res.status(200).json({
            success: true,
            message: "Projects updated successfully",
            data: resume,
        });

    } catch (err) {
        return handleRouteError(err, res);
    }
});

// ─── Experience ───────────────────────────────────────────────────────────────

resRouter.post("/build-resume/experience-info-save", userAuth, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }

        validateExperienceData(req.body);

        const user = req.user;
        const resume = await ResumeProfileSchema.findOne({ userId: user._id });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found. Please complete header info first.",
            });
        }

        resume.experience = req.body.experience;
        await resume.save();
        return res.status(200).json({
            success: true,
            message: "Experience updated successfully",
            data: resume,
        });

    } catch (err) {
        return handleRouteError(err, res);
    }
});

// ─── Education ────────────────────────────────────────────────────────────────

resRouter.post("/build-resume/education-info-save", userAuth, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }

        validateEducationData(req.body);

        const user = req.user;
        const resume = await ResumeProfileSchema.findOne({ userId: user._id });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found. Please complete header info first.",
            });
        }

        resume.education = req.body.education;
        await resume.save();
        return res.status(200).json({
            success: true,
            message: "Education updated successfully",
            data: resume,
        });
    } catch (err) {
        return handleRouteError(err, res);
    }
});

// ─── Certifications ───────────────────────────────────────────────────────────

resRouter.post("/build-resume/certifications-info-save", userAuth, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }

        validateCertificatesData(req.body);

        const user = req.user;
        const resume = await ResumeProfileSchema.findOne({ userId: user._id });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found. Please complete header info first.",
            });
        }

        resume.certifications = req.body.certificates;
        await resume.save();
        return res.status(200).json({
            success: true,
            message: "Certifications updated successfully",
            data: resume,
        });

    } catch (err) {
        return handleRouteError(err, res);
    }
});

// ─── Achievements ─────────────────────────────────────────────────────────────

resRouter.post("/build-resume/achievements-info-save", userAuth, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }

        validateAchievementsData(req.body);

        const user = req.user;
        const resume = await ResumeProfileSchema.findOne({ userId: user._id });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found. Please complete header info first.",
            });
        }

        resume.achievements = req.body.achievements;
        await resume.save();
        return res.status(200).json({
            success: true,
            message: "Achievements updated successfully",
            data: resume,
        });

    } catch (err) {
        return handleRouteError(err, res);
    }
});

// ─── Languages ────────────────────────────────────────────────────────────────

resRouter.post("/build-resume/languages-info-save", userAuth, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }

        validateLanguagesData(req.body);

        const user = req.user;
        const resume = await ResumeProfileSchema.findOne({ userId: user._id });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found. Please complete header info first.",
            });
        }

        resume.languages = req.body.languages;
        await resume.save();
        return res.status(200).json({
            success: true,
            message: "Languages updated successfully",
            data: resume,
        });

    } catch (err) {
        return handleRouteError(err, res);
    }
});

// ─── Get Full Resume ──────────────────────────────────────────────────────────

resRouter.get("/build-resume/get-resume", userAuth, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }

        const resume = await ResumeProfileSchema.findOne({ userId: req.user._id });

        if (!resume) {
            return res.status(200).json({
                success: false,
                message: "No resume found for this user.",
                data: null,
            });
        }

        return res.status(200).json({
            success: true,
            message: "Resume fetched successfully",
            data: resume,
        });

    } catch (err) {
        return handleRouteError(err, res);
    }
});

resRouter.get("/build-resume/get-resume/:username", async (req, res) => {
    try {
        const { username } = req.params;
        const targetUser = await User.findOne({ username });
        if (!targetUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const resume = await ResumeProfileSchema.findOne({ userId: targetUser._id });

        if (!resume) {
            return res.status(200).json({
                success: false,
                message: "No resume found for this user.",
                data: null,
            });
        }

        return res.status(200).json({
            success: true,
            message: "Resume fetched successfully",
            data: resume,
        });

    } catch (err) {
        return handleRouteError(err, res);
    }
});


resRouter.post("/build-resume/summary-body", userAuth, async (req, res) => {

    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }
        validateSummaryBodyData(req.body);
        const resume = await ResumeProfileSchema.findOne({ userId: req.user._id });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found. Please complete header info first.",
            });
        }
        resume.summaryBody = req.body.summaryBody;
        await resume.save();

        return res.status(200).json({
            success: true,
            message: "Summary Body updated successfully",
            data: resume,
        });

    } catch (err) {
        return handleRouteError(err, res);
    }
})

// ─── Career Intelligence ────────────────────────────────────────────────────────

// GET career intelligence
resRouter.get("/resume/career-intelligence", userAuth, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }

        const resume = await ResumeProfileSchema.findOne({ userId: req.user._id });
        if (!resume) {
            return res.status(404).json({ success: false, message: "Resume not found" });
        }

        // Always calculate fresh completeness as single source of truth
        const completeness = careerIntelligenceService.calculateCompleteness(req.user, resume);

        let intelligenceData = resume.careerIntelligence;

        // If data exists, update its completeness object with the fresh calculation
        if (intelligenceData) {
            intelligenceData.profileCompleteness = completeness;
        } else {
            // Safe default if never generated
            intelligenceData = { profileCompleteness: completeness };
        }

        const generationAllowed = completeness.score >= 90;
        const displayUnlocked = completeness.score >= 90;

        // Enforce Backend Gating: Strip explanations and details if < 90
        if (!displayUnlocked && intelligenceData) {
            const safeIntelligence = { profileCompleteness: completeness };
            const dimensions = [
                'profileStrength', 'technicalReadiness', 'projectEvidence',
                'interviewReadiness', 'jobAlignment', 'communication'
            ];

            dimensions.forEach(dim => {
                if (intelligenceData[dim]) {
                    // Provide the score and timestamp, but mask the sensitive explanations
                    safeIntelligence[dim] = {
                        score: intelligenceData[dim].score,
                        timestamp: intelligenceData[dim].timestamp,
                        locked: true
                    };
                }
            });
            intelligenceData = safeIntelligence;
        }

        return res.status(200).json({
            success: true,
            data: intelligenceData,
            meta: {
                generationAllowed,
                displayUnlocked,
                completenessScore: completeness.score
            }
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
});

// POST generate career intelligence
resRouter.post("/resume/career-intelligence/generate", userAuth, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please Re-Login" });
        }

        const resume = await ResumeProfileSchema.findOne({ userId: req.user._id });
        if (!resume) {
            return res.status(404).json({ success: false, message: "Resume not found" });
        }

        // Validate 90% threshold before attempting generation
        const completeness = careerIntelligenceService.calculateCompleteness(req.user, resume);
        if (completeness.score < 90) {
            return res.status(403).json({
                success: false,
                message: "Profile completeness must be at least 90% to generate Career Intelligence."
            });
        }

        // Generate data via Gemini
        const generatedIntelligence = await careerIntelligenceService.generateCareerIntelligence(req.user, resume);

        // Store intelligence in DB
        resume.careerIntelligence = generatedIntelligence;
        await resume.save();

        return res.status(200).json({
            success: true,
            message: "Career Intelligence successfully generated.",
            data: {
                // Send back the gated view or full view depending on score
                displayUnlocked: completeness.score >= 90,
                completenessScore: completeness.score
            }
        });

    } catch (err) {
        console.error("Career Intelligence Generation Error:", err);
        return res.status(500).json({ success: false, message: err.message || "Failed to generate Career Intelligence." });
    }
});

module.exports = resRouter;