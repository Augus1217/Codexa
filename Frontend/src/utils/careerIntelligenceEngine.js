export const generateCareerIntelligence = (resData) => {
    if (!resData) return null;

    const {
        header: _header = null,
        skills = [],
        projects = [],
        experience = [],
        education = [],
        summaryBody = "",
        certifications = [],
        achievements = [],
        languages = []
    } = resData;

    // Guard: default values only apply when the value is `undefined`, NOT `null`.
    // Redux initialises header as null, so we must coerce null → {} here.
    const header = _header ?? {};

    // --- Helper Functions ---
    const getWords = (htmlStr) => {
        if (!htmlStr) return [];
        const text = htmlStr.replace(/<[^>]*>?/gm, ' ');
        return text.split(/\s+/).filter(w => w.length > 2).map(w => w.toLowerCase());
    };

    const extractTechStack = (projects) => {
        return projects.map(p => p.projectTechStack?.split(',').map(s => s.trim().toLowerCase()) || []).flat();
    };

    // --- Header Analysis ---
    const analyzeHeader = () => {
        let score = 0;
        let maxScore = 7;
        if (header.fname && header.lname) score += 2; // Identity is crucial
        if (header.summaryTitle) score += 1;
        if (header.email) score += 1;
        if (header.phone) score += 1;
        if (header.linkedin) score += 1;
        if (header.github || header.portfolio) score += 1; // Tech portfolio

        const completeness = Math.round((score / maxScore) * 100);
        
        let gap = null;
        if (!header.github && !header.portfolio) {
            gap = { type: 'header', link: '/app/build-resume/header-content', title: 'Portfolio Missing', desc: 'Add a GitHub or portfolio link to strengthen professional discoverability.', severity: 'HIGH' };
        } else if (!header.linkedin) {
            gap = { type: 'header', link: '/app/build-resume/header-content', title: 'LinkedIn Missing', desc: 'Add a LinkedIn URL for networking.', severity: 'MEDIUM' };
        } else if (!header.summaryTitle) {
            gap = { type: 'header', link: '/app/build-resume/header-content', title: 'Professional Title Missing', desc: 'Add a professional headline (e.g. Frontend Developer).', severity: 'MEDIUM' };
        }

        return { completeness, gap };
    };

    // --- Experience Analysis ---
    const analyzeExperience = () => {
        let metricsCount = 0;
        let entriesWithProof = 0;
        
        // simple heuristic: numbers, %, $ are metrics
        const metricRegex = /\d+%|\$\d+|\d+x|\d+ users|\d+k/i;

        experience.forEach(exp => {
            const desc = exp.description || "";
            if (metricRegex.test(desc)) {
                metricsCount += 1;
                entriesWithProof += 1;
            } else if (desc.length > 50) {
                // description only
            }
        });

        const proofDensity = experience.length > 0 ? Math.round((entriesWithProof / experience.length) * 100) : 0;
        const impactScore = experience.length > 0 ? Math.min(100, Math.round((metricsCount / experience.length) * 100)) : 0;
        const roleClarity = experience.length > 0 ? 100 : 0;

        let gap = null;
        if (experience.length > 0 && proofDensity < 50) {
            gap = { 
                type: 'experience', 
                link: '/app/build-resume/experience-content',
                title: 'Impact Evidence', 
                desc: `${experience.length - entriesWithProof} experience entries lack measurable outcomes (e.g. %, scale, time saved).`, 
                severity: 'HIGH' 
            };
        } else if (experience.length === 0) {
            gap = { type: 'experience', link: '/app/build-resume/experience-content', title: 'No Experience Added', desc: 'Add work experience or internships to build credibility.', severity: 'MEDIUM' };
        }

        return {
            roleClarity,
            impactEvidence: impactScore,
            proofDensity,
            entriesCount: experience.length,
            entriesWithProof,
            gap
        };
    };

    // --- Projects Analysis ---
    const analyzeProjects = () => {
        let strongTechCount = 0;
        let outcomesCount = 0;
        let linksCount = 0;
        
        const metricRegex = /\d+%|\$\d+|\d+x|\d+ users|\d+k/i;

        projects.forEach(p => {
            if (p.projectTechStack && p.projectTechStack.split(',').length >= 2) strongTechCount += 1;
            if (metricRegex.test(p.description || "")) outcomesCount += 1;
            if (p.projectLink) linksCount += 1;
        });

        const projectEvidenceScore = projects.length > 0 ? Math.round(((strongTechCount + linksCount + outcomesCount) / (projects.length * 3)) * 100) : 0;

        let gap = null;
        if (projects.length > 0 && outcomesCount === 0) {
            gap = { type: 'projects', link: '/app/build-resume/project-content', title: 'Project Outcomes Missing', desc: 'Your projects lack measurable results. Add metrics to demonstrate impact.', severity: 'MEDIUM' };
        } else if (projects.length > 0 && linksCount === 0) {
            gap = { type: 'projects', link: '/app/build-resume/project-content', title: 'Live Links Missing', desc: 'None of your projects have live links or GitHub repos.', severity: 'HIGH' };
        } else if (projects.length === 0) {
            gap = { type: 'projects', link: '/app/build-resume/project-content', title: 'No Projects Added', desc: 'Add projects to demonstrate practical skills.', severity: 'HIGH' };
        }

        return {
            projectEvidenceScore,
            strongTechCount,
            outcomesCount,
            linksCount,
            total: projects.length,
            gap
        };
    };

    // --- Skills Analysis (Cross-Component) ---
    const analyzeSkills = () => {
        let proven = [];
        let supported = [];
        let listed = [];

        const projectTech = extractTechStack(projects);
        const expWords = experience.map(e => getWords(e.description)).flat();
        
        skills.forEach(skillGroup => {
            const skillList = (typeof skillGroup.skills === 'string') 
                ? skillGroup.skills.split(',').map(s => s.trim()) 
                : skillGroup.skills || [];
                
            skillList.forEach(skill => {
                if (!skill) return;
                const skillLower = skill.toLowerCase();
                
                const inProjects = projectTech.some(t => t.includes(skillLower) || skillLower.includes(t));
                const inExperience = expWords.includes(skillLower);
                
                if (inProjects && inExperience) proven.push(skill);
                else if (inProjects || inExperience) supported.push(skill);
                else listed.push(skill);
            });
        });

        const totalSkills = proven.length + supported.length + listed.length;
        const skillCredibility = totalSkills > 0 ? Math.round(((proven.length * 2 + supported.length) / (totalSkills * 2)) * 100) : 0;
        
        let gap = null;
        if (listed.length > 5 && skillCredibility < 50) {
            gap = { type: 'skills', link: '/app/build-resume/skill-content', title: 'Skill Proof Missing', desc: `${listed.length} listed skills have no supporting evidence in projects or experience.`, severity: 'MEDIUM' };
        }

        return {
            skillCredibility,
            proven,
            supported,
            listed,
            totalSkills,
            gap
        };
    };

    // --- Education Analysis ---
    const analyzeEducation = () => {
        const eduScore = education.length > 0 ? 100 : 0;
        let completeness = 0;
        education.forEach(e => {
            if (e.institutionName && e.degree) completeness += 50;
            if (e.fieldOfStudy) completeness += 25;
            if (e.gpa) completeness += 25;
        });
        if (education.length > 0) completeness = completeness / education.length;
        return { completeness };
    };

    // --- Summary Analysis ---
    const analyzeSummary = () => {
        const wordCount = summaryBody.split(/\s+/).length;
        const hasImpact = /\d+%|\$\d+|\d+x|\d+ users|\d+k/i.test(summaryBody);
        const positionScore = Math.min(100, wordCount > 20 ? 80 + (hasImpact ? 20 : 0) : wordCount * 4);
        
        let gap = null;
        if (wordCount < 20) {
            gap = { type: 'summary', link: '/app/build-resume/summary-content', title: 'Weak Summary', desc: 'Your summary is too short. Elaborate on your professional positioning.', severity: 'LOW' };
        } else if (!hasImpact) {
            gap = { type: 'summary', link: '/app/build-resume/summary-content', title: 'Summary Lacks Impact', desc: 'Add one quantified achievement to strengthen your professional positioning.', severity: 'MEDIUM' };
        }

        return {
            positionScore,
            wordCount,
            gap
        };
    };
    
    // --- Additionals Analysis ---
    const analyzeAdditionals = () => {
        const langScore = languages.length > 0 ? 100 : 0;
        const achieveScore = achievements.length > 0 ? 100 : 0;
        const certScore = certifications.length > 0 ? 100 : 0;
        return { langScore, achieveScore, certScore };
    };

    // --- Run Analyzers ---
    const headObj = analyzeHeader();
    const expObj = analyzeExperience();
    const projObj = analyzeProjects();
    const skillObj = analyzeSkills();
    const eduObj = analyzeEducation();
    const sumObj = analyzeSummary();
    const addObj = analyzeAdditionals();

    // --- Overall Signals ---
    let populatedSections = 0;
    if (headObj.completeness > 50) populatedSections++;
    if (experience.length > 0) populatedSections++;
    if (projects.length > 0) populatedSections++;
    if (education.length > 0) populatedSections++;
    if (skills.length > 0) populatedSections++;
    
    const overallCompleteness = Math.round((populatedSections / 5) * 100);
    const overallEvidence = Math.round((expObj.proofDensity + projObj.projectEvidenceScore + skillObj.skillCredibility) / 3) || 0;
    
    // Technical depth heuristically based on projects + skills
    const technicalDepth = Math.round(((skillObj.proven.length * 10 + skillObj.supported.length * 5) / Math.max(1, skillObj.totalSkills) * 10) + (projObj.strongTechCount > 0 ? 20 : 0));
    const communication = sumObj.positionScore;
    
    // Specificity evaluates if the data provided is detailed (metrics, links)
    const specificity = Math.round((expObj.impactEvidence + projObj.projectEvidenceScore + sumObj.positionScore) / 3) || 0;

    // Overall Strength
    const overallStrength = Math.round((overallCompleteness * 0.25) + (overallEvidence * 0.45) + (Math.min(100, technicalDepth) * 0.15) + (specificity * 0.15));

    // Compile Gaps
    const rawGaps = [headObj.gap, expObj.gap, projObj.gap, skillObj.gap, sumObj.gap].filter(Boolean);
    const sortedGaps = rawGaps.sort((a, b) => {
        const rank = { HIGH: 3, MEDIUM: 2, LOW: 1 };
        return rank[b.severity] - rank[a.severity];
    });

    return {
        overallStrength: overallStrength || 0,
        signals: {
            completeness: overallCompleteness,
            evidence: overallEvidence || 0,
            technicalDepth: Math.min(100, technicalDepth) || 0,
            specificity: specificity || 0,
            communication: communication || 0,
            jobAlignment: 0 // Mock for now
        },
        components: {
            header: headObj,
            experience: expObj,
            projects: projObj,
            skills: skillObj,
            education: eduObj,
            summary: sumObj,
            additional: addObj
        },
        gaps: sortedGaps,
        topActions: sortedGaps.slice(0, 3)
    };
};
