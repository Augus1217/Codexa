import { generateCareerIntelligence } from './careerIntelligenceEngine';

export const calculateResumeScores = (resData) => {
    const intel = generateCareerIntelligence(resData);
    
    if (!intel) {
        return {
            overall: { score: 0, label: "Empty", dimensions: { completeness: 0, evidence: 0, technicalDepth: 0 } },
            components: {
                header: { score: 0, missing: [] },
                experience: { score: 0, proofDensity: 0, noProofCount: 0 },
                education: { score: 0 },
                skills: { score: 0, listedCount: 0, provenCount: 0 },
                summary: { score: 0, wordCount: 0 },
                projects: { score: 0, linksCount: 0, noOutcomesCount: 0 },
                additional: { score: 0 }
            }
        };
    }

    const { components, signals, overallStrength } = intel;

    // Helper for header missing fields
    const headerMissing = [];
    if (!resData?.header?.fname) headerMissing.push('First Name');
    if (!resData?.header?.lname) headerMissing.push('Last Name');
    if (!resData?.header?.email) headerMissing.push('Email');
    if (!resData?.header?.phone) headerMissing.push('Phone');
    if (!resData?.header?.linkedin) headerMissing.push('LinkedIn');
    if (!resData?.header?.summaryTitle) headerMissing.push('Professional Title');
    if (!resData?.header?.github && !resData?.header?.portfolio) headerMissing.push('Portfolio/GitHub');

    return {
        overall: { 
            score: overallStrength, 
            label: overallStrength >= 80 ? "Strong" : overallStrength >= 50 ? "Average" : "Needs Work", 
            dimensions: { 
                completeness: signals.completeness, 
                evidence: signals.evidence, 
                technicalDepth: signals.technicalDepth 
            } 
        },
        components: {
            header: { 
                score: components.header.completeness, 
                missing: headerMissing 
            },
            experience: { 
                score: components.experience.impactEvidence, 
                proofDensity: components.experience.proofDensity, 
                noProofCount: components.experience.entriesCount - components.experience.entriesWithProof 
            },
            education: { 
                score: components.education.completeness 
            },
            skills: { 
                score: components.skills.skillCredibility, 
                listedCount: components.skills.listed.length, 
                provenCount: components.skills.proven.length 
            },
            summary: { 
                score: components.summary.positionScore, 
                wordCount: components.summary.wordCount 
            },
            projects: { 
                score: components.projects.projectEvidenceScore, 
                linksCount: components.projects.linksCount, 
                noOutcomesCount: components.projects.total - components.projects.outcomesCount 
            },
            additional: { 
                score: (components.additional.langScore + components.additional.achieveScore + components.additional.certScore) / 3 || 0
            }
        }
    };
};
