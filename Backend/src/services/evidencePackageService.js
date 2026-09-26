const Issue = require('../models/issue');
const VerificationContract = require('../models/verificationContract');
const Repository = require('../models/repository');
const Commit = require('../models/commit');
const githubService = require('./githubService');
const crypto = require('crypto');

/**
 * Normalizes and collects all evidence for an EvidenceSubmission.
 * Gathers authentic Git diffs, test files, repository context, and contract checkpoints.
 */
async function collectEvidencePackage({ submissionId, issueId, artifacts = [], developerNote = '', submittedBy = null, policyVersion = 'truth-policy-v1' }) {
    // 1. Fetch Issue and Project
    const issue = await Issue.findById(issueId).populate('projectId');
    if (!issue) {
        throw new Error(`Issue not found: ${issueId}`);
    }

    // 2. Fetch Active Verification Contract
    const contract = await VerificationContract.findOne({ issueId }).sort({ version: -1 });
    if (!contract) {
        throw new Error(`Verification contract not found for issue: ${issueId}`);
    }

    // 3. Fetch Repository
    let repository = null;
    if (artifacts.length > 0 && artifacts[0].repositoryId) {
        repository = await Repository.findById(artifacts[0].repositoryId);
    }
    if (!repository && issue.projectId?.githubRepositoryId) {
        repository = await Repository.findById(issue.projectId.githubRepositoryId);
    }
    if (!repository) {
        repository = await Repository.findOne().sort({ createdAt: -1 });
    }

    // 4. Collect Commit Evidences
    const commitsEvidence = [];
    let totalAdditions = 0;
    let totalDeletions = 0;
    const changedFilesSet = new Set();
    const testFilesSet = new Set();

    for (const artifact of artifacts) {
        const sha = artifact.sha;
        let commitPayload = null;

        if (repository && repository.owner && repository.name) {
            try {
                commitPayload = await githubService.getCommitDetails(
                    repository.installationId,
                    repository.owner,
                    repository.name,
                    sha
                );
            } catch (err) {
                console.warn(`[EvidencePackage] Failed fetching live commit ${sha} from GitHub API:`, err.message);
            }
        }

        // Fallback to local Commit collection if GitHub API is offline or rate-limited
        if (!commitPayload) {
            const localCommit = await Commit.findOne({ sha });
            if (localCommit) {
                commitPayload = {
                    sha: localCommit.sha,
                    message: localCommit.message,
                    author: localCommit.author,
                    timestamp: localCommit.timestamp,
                    files: []
                };
            }
        }

        if (commitPayload) {
            const commitFiles = (commitPayload.files || []).map(f => {
                const isTest = /(test|spec|\btests\b|\b__tests__\b)/i.test(f.filename) || 
                               f.filename.endsWith('.test.js') || 
                               f.filename.endsWith('.spec.js') || 
                               f.filename.endsWith('.test.ts') || 
                               f.filename.endsWith('.spec.ts') || 
                               f.filename.endsWith('_test.go') || 
                               f.filename.startsWith('test_');

                changedFilesSet.add(f.filename);
                if (isTest) testFilesSet.add(f.filename);

                totalAdditions += (f.additions || 0);
                totalDeletions += (f.deletions || 0);

                // Token-reduction: Truncate excessively huge diffs (> 3000 chars per file) to prevent Groq token limits
                let patch = f.patch || '';
                if (patch.length > 4000) {
                    patch = patch.substring(0, 4000) + '\n... [DIFF TRUNCATED FOR TOKEN OPTIMIZATION]';
                }

                return {
                    filename: f.filename,
                    status: f.status || 'modified',
                    previousFilename: f.previous_filename || null,
                    additions: f.additions || 0,
                    deletions: f.deletions || 0,
                    isTest,
                    patch
                };
            });

            // Deterministic sort of files
            commitFiles.sort((a, b) => a.filename.localeCompare(b.filename));

            commitsEvidence.push({
                sha: commitPayload.sha || sha,
                message: commitPayload.commit?.message || commitPayload.message || 'No commit message',
                author: commitPayload.commit?.author?.name || commitPayload.author?.name || 'Developer',
                authorUsername: commitPayload.author?.login || null,
                timestamp: commitPayload.commit?.author?.date || commitPayload.timestamp || new Date().toISOString(),
                stats: {
                    additions: commitPayload.stats?.additions || 0,
                    deletions: commitPayload.stats?.deletions || 0,
                    total: commitPayload.stats?.total || 0
                },
                parents: (commitPayload.parents || []).map(p => p.sha),
                files: commitFiles
            });
        }
    }

    // Deterministic sort of commits
    commitsEvidence.sort((a, b) => a.sha.localeCompare(b.sha));

    let ciRuns = [];
    let prs = [];
    let expanded_github_context = {
        pr_reviews: [],
        pr_comments: [],
        failed_ci_jobs: []
    };

    if (repository && repository.owner && repository.name && ['feature', 'problem'].includes(issue.type)) {
        try {
            // Fetch workflow runs (limit to 5)
            const runs = await githubService.getInstallationWorkflowRuns(repository.installationId, repository.owner, repository.name, 5);
            ciRuns = await Promise.all(runs.map(async (run) => {
                let jobs = [];
                if (run.conclusion === 'failure') {
                    const fetchedJobs = await githubService.getWorkflowRunJobs(repository.installationId, repository.owner, repository.name, run.id);
                    jobs = fetchedJobs.filter(j => j.conclusion === 'failure').map(j => ({
                        name: j.name,
                        conclusion: j.conclusion,
                        steps: (j.steps || []).filter(s => s.conclusion === 'failure').map(s => s.name)
                    }));
                    expanded_github_context.failed_ci_jobs.push(...jobs);
                }
                return {
                    id: run.id,
                    name: run.name,
                    head_sha: run.head_sha,
                    status: run.status,
                    conclusion: run.conclusion,
                    html_url: run.html_url,
                    failed_jobs: jobs
                };
            }));

            // Fetch open PRs (limit to 5)
            const openPrs = await githubService.getInstallationPullRequests(repository.installationId, repository.owner, repository.name, "open", 5);
            prs = await Promise.all(openPrs.map(async (pr) => {
                const reviews = await githubService.getPullRequestReviews(repository.installationId, repository.owner, repository.name, pr.number);
                const comments = await githubService.getPullRequestComments(repository.installationId, repository.owner, repository.name, pr.number);
                
                const mappedReviews = reviews.map(r => ({ state: r.state, body: r.body, user: r.user?.login }));
                const mappedComments = comments.map(c => ({ body: c.body, user: c.user?.login }));
                
                expanded_github_context.pr_reviews.push(...mappedReviews);
                expanded_github_context.pr_comments.push(...mappedComments);
                
                return {
                    number: pr.number,
                    title: pr.title,
                    state: pr.state,
                    head_sha: pr.head?.sha,
                    base_sha: pr.base?.sha,
                    html_url: pr.html_url,
                    body: pr.body,
                    reviews: mappedReviews,
                    comments: mappedComments
                };
            }));
        } catch (err) {
            console.warn(`[EvidencePackage] Failed fetching conditional GitHub evidence for ${issue.type}:`, err.message);
        }
    }

    // 5. Normalize Contract Checkpoints for AI Evaluation
    const normalizedCheckpoints = (contract.checkpoints || []).map((cp, idx) => ({
        id: cp._id ? cp._id.toString() : `cp_${idx + 1}`,
        description: cp.description,
        type: cp.type || 'code',
        priority: cp.priority || 'NORMAL',
        expectedOutcome: cp.expectedOutcome || '',
        evidenceRequirements: cp.evidenceRequirements || [],
        verificationMethod: cp.verificationMethod || ''
    }));
    
    normalizedCheckpoints.sort((a, b) => a.id.localeCompare(b.id));

    // 6. Build the Final Normalized Evidence Package
    const evidencePackage = {
        submissionId: submissionId ? submissionId.toString() : null,
        issue: {
            id: issue._id.toString(),
            title: issue.title,
            description: issue.description || '',
            type: issue.type || 'feature',
            priority: issue.priority || 'normal'
        },
        contract: {
            id: contract._id.toString(),
            version: contract.version,
            summary: contract.summary || '',
            readinessScore: contract.readinessScore || 80,
            checkpoints: normalizedCheckpoints,
            expectedBehaviors: (contract.expectedBehaviors || []).map(eb => ({
                condition: eb.condition,
                expectedBehavior: eb.expectedBehavior,
                expectedStatusCode: eb.expectedStatusCode || null
            })),
            testExpectations: (contract.testExpectations || []).map(te => ({
                description: te.description,
                expectedEvidence: te.expectedEvidence || []
            })),
            edgeCases: (contract.edgeCases || []).map(ec => ({
                description: ec.description,
                required: ec.required || false
            }))
        },
        repository: repository ? {
            id: repository._id ? repository._id.toString() : null,
            installationId: repository.installationId,
            owner: repository.owner,
            name: repository.name,
            defaultBranch: repository.defaultBranch || 'main'
        } : null,
        commits: commitsEvidence,
        pullRequests: prs,
        ciRuns: ciRuns,
        expanded_github_context,
        summaryStats: {
            totalCommits: commitsEvidence.length,
            totalFilesChanged: changedFilesSet.size,
            totalAdditions,
            totalDeletions,
            testFilesCount: testFilesSet.size,
            changedFiles: Array.from(changedFilesSet).sort(),
            testFiles: Array.from(testFilesSet).sort()
        },
        humanContext: {
            developerNote: developerNote || '',
            submittedBy: submittedBy ? submittedBy.toString() : null
        },
        collectedAt: new Date().toISOString(),
        policyVersion
    };

    // Calculate Deterministic Input Hash
    const hashPayload = {
        issueId: evidencePackage.issue.id,
        contractVersion: evidencePackage.contract.version,
        commits: evidencePackage.commits.map(c => ({
            sha: c.sha,
            files: c.files.map(f => ({
                filename: f.filename,
                patchLength: f.patch.length, // Simplified diff fingerprint for stability
                status: f.status
            }))
        })),
        policyVersion
    };

    const hashString = JSON.stringify(hashPayload);
    const inputHash = crypto.createHash('sha256').update(hashString).digest('hex');
    evidencePackage.inputHash = inputHash;

    return evidencePackage;
}

module.exports = {
    collectEvidencePackage
};
