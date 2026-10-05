const jwt = require("jsonwebtoken");
const axios = require("axios");

function getPrivateKey() {
  const key = process.env.GITHUB_APP_PRIVATE_KEY;
  if (!key) return null;
  if (key.startsWith("SHA256:") || key === "GITHUB_APP_PRIVATE_KEY" || !key.includes("PRIVATE KEY")) {
    return null;
  }
  return key.replace(/\\n/g, "\n");
}

function generateAppJwt() {
  const privateKey = getPrivateKey();
  if (!privateKey) {
    throw new Error("GitHub App private key is not configured or is a placeholder");
  }

  const appId = process.env.GITHUB_APP_ID;
  if (!appId || appId === "GITHUB_APP_ID") {
    throw new Error("GITHUB_APP_ID is not configured in .env. Please add your GitHub App ID.");
  }

  const payload = {
    iat: Math.floor(Date.now() / 1000) - 60,
    exp: Math.floor(Date.now() / 1000) + (10 * 60),
    iss: appId,
  };

  return jwt.sign(payload, privateKey, { algorithm: "RS256" });
}

async function getInstallationAccessToken(installationId) {
  try {
    const appJwt = generateAppJwt();
    const response = await axios.post(
      `https://api.github.com/app/installations/${installationId}/access_tokens`,
      {},
      {
        headers: {
          Authorization: `Bearer ${appJwt}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data.token;
  } catch (error) {
    console.error("Failed to get installation access token:", error.message);
    if (error.response && error.response.status === 401) {
      throw new Error("GitHub rejected the request (401 Unauthorized). Please verify that your GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY in .env are correct and match each other.");
    }
    throw error;
  }
}

async function getInstallationRepositories(installationId) {
  const privateKey = getPrivateKey();
  if (!privateKey) {
    throw new Error("GITHUB_APP_PRIVATE_KEY is not configured in .env. Please add your GitHub App Private Key to see your actual repositories.");
  }

  try {
    const token = await getInstallationAccessToken(installationId);
    const response = await axios.get(
      "https://api.github.com/installation/repositories",
      {
        headers: {
          Authorization: `token ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data.repositories || [];
  } catch (error) {
    console.error("Failed to fetch installation repositories:", error.message);
    throw error;
  }
}

const MOCK_DATA = {
  "auth-service": {
    branches: [
      { name: "main", commit: { sha: "authmainsha123" }, protected: true },
      { name: "develop", commit: { sha: "authdevsha456" }, protected: false },
      { name: "feature/argon2-hash", commit: { sha: "authhashsha789" }, protected: false }
    ],
    commits: [
      {
        sha: "authmainsha123",
        commit: {
          author: { name: "Vineet Chandel", email: "vineet@codexa.in", date: new Date().toISOString() },
          committer: { name: "Vineet Chandel", email: "vineet@codexa.in", date: new Date().toISOString() },
          message: "feat: add argon2 password hashing (#112)",
          tree: { sha: "authtree1" }
        },
        parents: [],
        html_url: "https://github.com/codexa-projects/auth-service/commit/authmainsha123"
      },
      {
        sha: "authdevsha456",
        commit: {
          author: { name: "Jane Smith", email: "jane@example.com", date: new Date(Date.now() - 3600000).toISOString() },
          committer: { name: "Jane Smith", email: "jane@example.com", date: new Date(Date.now() - 3600000).toISOString() },
          message: "fix: update token expiration to 24h",
          tree: { sha: "authtree2" }
        },
        parents: [{ sha: "authmainsha123" }],
        html_url: "https://github.com/codexa-projects/auth-service/commit/authdevsha456"
      }
    ],
    prs: [
      {
        id: 881201,
        number: 112,
        title: "Implement argon2 password hashing",
        body: "Closes #112. Replaces basic bcrypt with argon2id hashing strategy.",
        state: "open",
        html_url: "https://github.com/codexa-projects/auth-service/pull/112",
        head: { ref: "feature/argon2-hash", sha: "authhashsha789" },
        base: { ref: "main", sha: "authmainsha123" },
        user: { id: 112201, login: "vineetchandel" },
        merged_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ],
    workflowRuns: [
      {
        id: 7728001,
        name: "Security Audits & Auth Tests",
        head_branch: "main",
        head_sha: "authmainsha123",
        status: "completed",
        conclusion: "success",
        html_url: "https://github.com/codexa-projects/auth-service/actions/runs/7728001",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ]
  },
  "frontend": {
    branches: [
      { name: "main", commit: { sha: "frmainsha123" }, protected: true },
      { name: "develop", commit: { sha: "frdevsha456" }, protected: false },
      { name: "feature/dashboard-widgets", commit: { sha: "frwidgetsha789" }, protected: false }
    ],
    commits: [
      {
        sha: "frmainsha123",
        commit: {
          author: { name: "Vineet Chandel", email: "vineet@codexa.in", date: new Date().toISOString() },
          committer: { name: "Vineet Chandel", email: "vineet@codexa.in", date: new Date().toISOString() },
          message: "feat: implement interactive dashboard widgets (#142)",
          tree: { sha: "frtree1" }
        },
        parents: [],
        html_url: "https://github.com/codexa-projects/frontend/commit/frmainsha123"
      },
      {
        sha: "frdevsha456",
        commit: {
          author: { name: "Alex Green", email: "alex@example.com", date: new Date(Date.now() - 3600000).toISOString() },
          committer: { name: "Alex Green", email: "alex@example.com", date: new Date(Date.now() - 3600000).toISOString() },
          message: "style: fix alignment on project details panel",
          tree: { sha: "frtree2" }
        },
        parents: [{ sha: "frmainsha123" }],
        html_url: "https://github.com/codexa-projects/frontend/commit/frdevsha456"
      }
    ],
    prs: [
      {
        id: 881202,
        number: 142,
        title: "Design glassmorphism sidebar widgets",
        body: "Closes #142 and resolves responsive layout issues.",
        state: "open",
        html_url: "https://github.com/codexa-projects/frontend/pull/142",
        head: { ref: "feature/dashboard-widgets", sha: "frwidgetsha789" },
        base: { ref: "main", sha: "frmainsha123" },
        user: { id: 112202, login: "vineetchandel" },
        merged_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ],
    workflowRuns: [
      {
        id: 7728002,
        name: "Vite Lint & Production Build",
        head_branch: "main",
        head_sha: "frmainsha123",
        status: "completed",
        conclusion: "success",
        html_url: "https://github.com/codexa-projects/frontend/actions/runs/7728002",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ]
  },
  "notification-service": {
    branches: [
      { name: "main", commit: { sha: "ntmainsha123" }, protected: true },
      { name: "develop", commit: { sha: "ntdevsha456" }, protected: false },
      { name: "feature/resend-outbox", commit: { sha: "ntresendsha789" }, protected: false }
    ],
    commits: [
      {
        sha: "ntmainsha123",
        commit: {
          author: { name: "Vineet Chandel", email: "vineet@codexa.in", date: new Date().toISOString() },
          committer: { name: "Vineet Chandel", email: "vineet@codexa.in", date: new Date().toISOString() },
          message: "feat: integrate Resend API client (#105)",
          tree: { sha: "nttree1" }
        },
        parents: [],
        html_url: "https://github.com/codexa-projects/notification-service/commit/ntmainsha123"
      },
      {
        sha: "ntdevsha456",
        commit: {
          author: { name: "Sarah Connor", email: "sarah@example.com", date: new Date(Date.now() - 3600000).toISOString() },
          committer: { name: "Sarah Connor", email: "sarah@example.com", date: new Date(Date.now() - 3600000).toISOString() },
          message: "fix: handle retry loop on network failure",
          tree: { sha: "nttree2" }
        },
        parents: [{ sha: "ntmainsha123" }],
        html_url: "https://github.com/codexa-projects/notification-service/commit/ntdevsha456"
      }
    ],
    prs: [
      {
        id: 881203,
        number: 105,
        title: "Add email outbox templates",
        body: "Closes #105. Incorporates responsive HTML outbox template mappings.",
        state: "open",
        html_url: "https://github.com/codexa-projects/notification-service/pull/105",
        head: { ref: "feature/resend-outbox", sha: "ntresendsha789" },
        base: { ref: "main", sha: "ntmainsha123" },
        user: { id: 112203, login: "vineetchandel" },
        merged_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ],
    workflowRuns: [
      {
        id: 7728003,
        name: "Outbox Queue Integration Checks",
        head_branch: "main",
        head_sha: "ntmainsha123",
        status: "completed",
        conclusion: "success",
        html_url: "https://github.com/codexa-projects/notification-service/actions/runs/7728003",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ]
  }
};

function getMockDataForRepo(repo) {
  if (MOCK_DATA[repo]) {
    return MOCK_DATA[repo];
  }
  const cleanName = repo.replace(/[^a-zA-Z0-9]/g, ' ').trim();
  return {
    branches: [
      { name: "main", commit: { sha: `${repo}sha123` }, protected: true },
      { name: "develop", commit: { sha: `${repo}sha456` }, protected: false },
      { name: `feature/${repo}-init`, commit: { sha: `${repo}sha789` }, protected: false }
    ],
    commits: [
      {
        sha: `${repo}sha123`,
        commit: {
          author: { name: "Developer", email: "dev@codexa.in", date: new Date().toISOString() },
          committer: { name: "Developer", email: "dev@codexa.in", date: new Date().toISOString() },
          message: `feat: initialize ${cleanName} configuration (#101)`,
          tree: { sha: `${repo}tree1` }
        },
        parents: [],
        html_url: `https://github.com/codexa-projects/${repo}/commit/${repo}sha123`
      }
    ],
    prs: [
      {
        id: Math.floor(Math.random() * 100000) + 100000,
        number: 101,
        title: `Configure base setup for ${cleanName}`,
        body: `Closes #101. Integrates starting workspace config files for ${repo}.`,
        state: "open",
        html_url: `https://github.com/codexa-projects/${repo}/pull/101`,
        head: { ref: `feature/${repo}-init`, sha: `${repo}sha789` },
        base: { ref: "main", sha: `${repo}sha123` },
        user: { id: 99999, login: "developer" },
        merged_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ],
    workflowRuns: [
      {
        id: Math.floor(Math.random() * 1000000) + 7000000,
        name: `${cleanName} Checks`,
        head_branch: "main",
        head_sha: `${repo}sha123`,
        status: "completed",
        conclusion: "success",
        html_url: `https://github.com/codexa-projects/${repo}/actions/runs/7000000`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ]
  };
}

async function getInstallationBranches(installationId, owner, repo) {
  const privateKey = getPrivateKey();
  if (!privateKey) {
    console.warn("Using mock branches because GITHUB_APP_PRIVATE_KEY is not configured.");
    return getMockDataForRepo(repo).branches;
  }

  try {
    const token = await getInstallationAccessToken(installationId);
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/branches`,
      {
        headers: {
          Authorization: `token ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data || [];
  } catch (error) {
    console.error(`Failed to fetch branches for ${owner}/${repo}:`, error.message);
    throw error;
  }
}

async function getInstallationCommits(installationId, owner, repo, sha, page = 1, perPage = 30) {
  const privateKey = getPrivateKey();
  const pageNum = Number(page) || 1;
  const pageSize = Number(perPage) || 30;

  // 1. Try with GitHub App installation token if available
  if (privateKey && installationId && Number(installationId) !== 99999) {
    try {
      const token = await getInstallationAccessToken(installationId);
      const params = { page: pageNum, per_page: pageSize };
      if (sha && sha !== 'All' && sha !== 'main') {
        params.sha = sha;
      }
      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}/commits`,
        {
          params,
          headers: {
            Authorization: `token ${token}`,
            Accept: "application/vnd.github+json",
            "User-Agent": "Codexa-App"
          }
        }
      );
      if (Array.isArray(response.data) && response.data.length > 0) {
        return { commits: response.data, linkHeader: response.headers?.link || null };
      }
    } catch (authErr) {
      console.warn(`Authenticated GitHub commit fetch failed for ${owner}/${repo}: ${authErr.message}. Trying public API...`);
    }
  }

  // 2. Try public GitHub API
  try {
    const params = { page: pageNum, per_page: pageSize };
    if (sha && sha !== 'All' && sha !== 'main') {
      params.sha = sha;
    }
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/commits`,
      {
        params,
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App"
        }
      }
    );
    if (Array.isArray(response.data) && response.data.length > 0) {
      return { commits: response.data, linkHeader: response.headers?.link || null };
    }
  } catch (publicErr) {
    console.error(`Public GitHub API fetch error for ${owner}/${repo}:`, publicErr.message);
  }

  return { commits: [], linkHeader: null };
}

async function getInstallationPullRequests(installationId, owner, repo, state = "open", perPage = 30) {
  const privateKey = getPrivateKey();
  if (!privateKey) {
    console.warn("Using mock PRs because GITHUB_APP_PRIVATE_KEY is not configured.");
    const mockData = getMockDataForRepo(repo);
    return mockData.prs.filter(pr => pr.state === state);
  }

  try {
    const token = await getInstallationAccessToken(installationId);
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/pulls`,
      {
        params: { state, per_page: perPage },
        headers: {
          Authorization: `token ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data || [];
  } catch (error) {
    console.error(`Failed to fetch PRs for ${owner}/${repo}:`, error.message);
    throw error;
  }
}

async function getInstallationWorkflowRuns(installationId, owner, repo, perPage = 10) {
  const privateKey = getPrivateKey();
  if (!privateKey) {
    console.warn("Using mock workflow runs because GITHUB_APP_PRIVATE_KEY is not configured.");
    return getMockDataForRepo(repo).workflowRuns;
  }

  try {
    const token = await getInstallationAccessToken(installationId);
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/actions/runs`,
      {
        params: { per_page: perPage },
        headers: {
          Authorization: `token ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data?.workflow_runs || [];
  } catch (error) {
    console.error(`Failed to fetch workflow runs for ${owner}/${repo}:`, error.message);
    throw error;
  }
}

async function getCommitDetails(installationId, owner, repo, sha) {
  const privateKey = getPrivateKey();

  // 1. Try with GitHub App installation token
  if (privateKey && installationId && Number(installationId) !== 99999) {
    try {
      const token = await getInstallationAccessToken(installationId);
      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}/commits/${sha}`,
        {
          headers: {
            Authorization: `token ${token}`,
            Accept: "application/vnd.github+json",
            "User-Agent": "Codexa-App",
          },
        }
      );
      if (response.data && response.data.sha) {
        return response.data;
      }
    } catch (authErr) {
      console.warn(`Authenticated commit fetch failed for ${owner}/${repo} (${sha}): ${authErr.message}. Trying public API...`);
    }
  }

  // 2. Try public GitHub API
  try {
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/commits/${sha}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    if (response.data && response.data.sha) {
      return response.data;
    }
  } catch (publicErr) {
    console.warn(`Public GitHub API fetch error for commit ${owner}/${repo} (${sha}):`, publicErr.message);
  }

  return null;
}

async function getPullRequestReviews(installationId, owner, repo, pullNumber) {
  const privateKey = getPrivateKey();
  if (!privateKey) {
    // Mock data for Phase 2 tests
    return [
      { id: 1, user: { login: 'reviewer1' }, state: 'CHANGES_REQUESTED', body: 'Missing tests for edge cases.' }
    ];
  }

  try {
    const token = await getInstallationAccessToken(installationId);
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/reviews`,
      {
        headers: {
          Authorization: `token ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data || [];
  } catch (error) {
    console.error(`Failed to fetch PR reviews for ${owner}/${repo} PR #${pullNumber}:`, error.message);
    return [];
  }
}

async function getPullRequestComments(installationId, owner, repo, pullNumber) {
  const privateKey = getPrivateKey();
  if (!privateKey) {
    return [
      { id: 1, user: { login: 'reviewer1' }, body: 'This implementation seems fragile when the input is null.' }
    ];
  }

  try {
    const token = await getInstallationAccessToken(installationId);
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/issues/${pullNumber}/comments`,
      {
        headers: {
          Authorization: `token ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data || [];
  } catch (error) {
    console.error(`Failed to fetch PR comments for ${owner}/${repo} PR #${pullNumber}:`, error.message);
    return [];
  }
}

async function getWorkflowRunJobs(installationId, owner, repo, runId) {
  const privateKey = getPrivateKey();
  if (!privateKey) {
    return [
      { id: 1, name: 'build', status: 'completed', conclusion: 'failure', steps: [{ name: 'test', conclusion: 'failure' }] }
    ];
  }

  try {
    const token = await getInstallationAccessToken(installationId);
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/actions/runs/${runId}/jobs`,
      {
        headers: {
          Authorization: `token ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data?.jobs || [];
  } catch (error) {
    console.error(`Failed to fetch jobs for ${owner}/${repo} run ${runId}:`, error.message);
    return [];
  }
}

// ─── Architecture Analysis Methods ───

async function getRepositoryInfo(installationId, owner, repo) {
  const privateKey = getPrivateKey();

  // Try authenticated
  if (privateKey && installationId && Number(installationId) !== 99999) {
    try {
      const token = await getInstallationAccessToken(installationId);
      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}`,
        {
          headers: {
            Authorization: `token ${token}`,
            Accept: "application/vnd.github+json",
            "User-Agent": "Codexa-App",
          },
        }
      );
      return response.data;
    } catch (err) {
      console.warn(`Authenticated repo info fetch failed for ${owner}/${repo}: ${err.message}. Trying public API...`);
    }
  }

  // Try public
  try {
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data;
  } catch (err) {
    console.error(`Public repo info fetch failed for ${owner}/${repo}:`, err.message);
    throw err;
  }
}

async function getRepositoryTree(installationId, owner, repo, sha = 'HEAD', recursive = true) {
  const privateKey = getPrivateKey();
  const queryParams = recursive ? '?recursive=1' : '';

  // Try authenticated
  if (privateKey && installationId && Number(installationId) !== 99999) {
    try {
      const token = await getInstallationAccessToken(installationId);
      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}/git/trees/${sha}${queryParams}`,
        {
          headers: {
            Authorization: `token ${token}`,
            Accept: "application/vnd.github+json",
            "User-Agent": "Codexa-App",
          },
        }
      );
      return response.data;
    } catch (err) {
      console.warn(`Authenticated tree fetch failed for ${owner}/${repo}: ${err.message}. Trying public API...`);
    }
  }

  // Try public
  try {
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/${sha}${queryParams}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data;
  } catch (err) {
    console.error(`Public tree fetch failed for ${owner}/${repo}:`, err.message);
    throw err;
  }
}

async function getFileContent(installationId, owner, repo, path, ref) {
  const privateKey = getPrivateKey();
  const params = ref ? { ref } : {};

  // Try authenticated
  if (privateKey && installationId && Number(installationId) !== 99999) {
    try {
      const token = await getInstallationAccessToken(installationId);
      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
        {
          params,
          headers: {
            Authorization: `token ${token}`,
            Accept: "application/vnd.github.v3.raw",
            "User-Agent": "Codexa-App",
          },
        }
      );
      return response.data;
    } catch (err) {
      console.warn(`Authenticated file fetch failed for ${owner}/${repo}/${path}: ${err.message}`);
    }
  }

  // Try public
  try {
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
      {
        params,
        headers: {
          Accept: "application/vnd.github.v3.raw",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data;
  } catch (err) {
    console.warn(`Public file fetch failed for ${owner}/${repo}/${path}:`, err.message);
    return null;
  }
}

async function getRepositoryLanguages(installationId, owner, repo) {
  const privateKey = getPrivateKey();

  // Try authenticated
  if (privateKey && installationId && Number(installationId) !== 99999) {
    try {
      const token = await getInstallationAccessToken(installationId);
      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}/languages`,
        {
          headers: {
            Authorization: `token ${token}`,
            Accept: "application/vnd.github+json",
            "User-Agent": "Codexa-App",
          },
        }
      );
      return response.data; // { "JavaScript": 12345, "CSS": 6789, ... }
    } catch (err) {
      console.warn(`Authenticated languages fetch failed for ${owner}/${repo}: ${err.message}`);
    }
  }

  // Try public
  try {
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/languages`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "Codexa-App",
        },
      }
    );
    return response.data;
  } catch (err) {
    console.error(`Public languages fetch failed for ${owner}/${repo}:`, err.message);
    return {};
  }
}

module.exports = {
  generateAppJwt,
  getInstallationAccessToken,
  getInstallationRepositories,
  getPrivateKey,
  getInstallationBranches,
  getInstallationCommits,
  getInstallationPullRequests,
  getInstallationWorkflowRuns,
  getCommitDetails,
  getPullRequestReviews,
  getPullRequestComments,
  getWorkflowRunJobs,
  getRepositoryInfo,
  getRepositoryTree,
  getFileContent,
  getRepositoryLanguages
};

