// Vanity URL Helpers

/**
 * Normalizes a string for use in a URL (lowercase, hyphen-separated).
 */
export const sluggify = (str) => {
    if (!str) return 'unknown';
    return String(str)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
};

/**
 * Returns the vanity URL for a project.
 */
export const getVanityProjectUrl = (project) => {
    if (!project) return '/app/projects';
    const projSlug = sluggify(project.title);
    
    if (project.teamName && project.teamName !== 'Independent') {
        const teamSlug = sluggify(project.teamName);
        return `/app/projects/${teamSlug}/${projSlug}/${project._id}`;
    }
    
    return `/app/projects/${projSlug}/${project._id}`;
};

/**
 * Returns the vanity URL for an issue within a project.
 */
export const getVanityIssueUrl = (project, issue) => {
    if (!project || !issue) return '/app/projects';
    
    const projSlug = sluggify(project.title);
    const issueSlug = sluggify(issue.title);
    
    if (project.teamName && project.teamName !== 'Independent') {
        const teamSlug = sluggify(project.teamName);
        return `/app/projects/${teamSlug}/${projSlug}/${project._id}/issue/${issueSlug}/${issue._id}`;
    }
    
    return `/app/projects/${projSlug}/${project._id}/issue/${issueSlug}/${issue._id}`;
};

/**
 * Returns the vanity URL for a team.
 */
export const getVanityTeamUrl = (team) => {
    if (!team) return '/app/teams';
    const teamSlug = sluggify(team.name);
    return `/app/teams/${teamSlug}/${team._id}`;
};
