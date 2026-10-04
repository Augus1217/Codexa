/**
 * Architecture Analysis Service v2.0
 * 
 * Enhanced pipeline with modular analyzers.
 * GitHub → Tree → Files → Languages → Dependencies/APIs → Services → 
 * Databases → Security → Flows → DataModels → Overview → Architecture JSON
 */

const githubService = require("./githubService");
const ApiFlowAnalyzer = require("./apiFlowAnalyzer");

// ── Exclusion patterns ──
const EXCLUDED_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', 'out', 'coverage',
  'vendor', '__pycache__', '.cache', '.parcel-cache', '.turbo',
  'target', 'bin', 'obj', '.tox', '.mypy_cache', '.pytest_cache',
  'bower_components', '.svn', '.hg', 'tmp', 'temp'
]);

const SECRET_FILES = new Set([
  '.env', '.env.local', '.env.production', '.env.development', '.env.staging',
  '.env.test', 'id_rsa', 'id_ed25519', '.pem', '.key', 'credentials.json',
  'service-account.json', 'token.json', '.npmrc', '.pypirc'
]);

const IMPORTANT_FILES = [
  'package.json', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lock',
  'requirements.txt', 'pyproject.toml', 'Pipfile', 'setup.py', 'setup.cfg',
  'pom.xml', 'build.gradle', 'build.gradle.kts',
  'go.mod', 'go.sum', 'Cargo.toml', 'Cargo.lock',
  'Gemfile', 'Gemfile.lock', 'composer.json',
  'tsconfig.json', 'jsconfig.json',
  'next.config.js', 'next.config.mjs', 'next.config.ts',
  'vite.config.js', 'vite.config.ts', 'vite.config.mjs',
  'nuxt.config.js', 'nuxt.config.ts',
  'angular.json', 'svelte.config.js',
  'webpack.config.js', 'rollup.config.js', 'esbuild.config.js',
  'Dockerfile', 'docker-compose.yml', 'docker-compose.yaml', 'compose.yml', 'compose.yaml',
  'nginx.conf',
  '.env.example',
  'README.md', 'readme.md',
  'Makefile', 'Taskfile.yml',
  'vercel.json', 'netlify.toml', 'fly.toml', 'render.yaml',
  'Procfile',
  '.eslintrc.json', '.eslintrc.js', 'eslint.config.js', 'eslint.config.mjs',
  '.prettierrc', '.prettierrc.json',
  'jest.config.js', 'jest.config.ts', 'vitest.config.ts', 'vitest.config.js',
  'tailwind.config.js', 'tailwind.config.ts', 'postcss.config.js',
];

const IMPORTANT_DIR_PATTERNS = [
  'prisma/schema.prisma',
  'drizzle.config.ts', 'drizzle.config.js',
  '.github/workflows',
  'terraform', 'k8s', 'helm', 'charts',
];

// ── Language color map ──
const LANGUAGE_COLORS = {
  'JavaScript': '#f7df1e', 'TypeScript': '#3178c6', 'Python': '#3572A5',
  'Java': '#b07219', 'Go': '#00ADD8', 'Rust': '#dea584',
  'Ruby': '#701516', 'PHP': '#4F5D95', 'C#': '#178600',
  'C++': '#f34b7d', 'C': '#555555', 'Swift': '#F05138',
  'Kotlin': '#A97BFF', 'Dart': '#00B4AB', 'Scala': '#c22d40',
  'Shell': '#89e051', 'HTML': '#e34c26', 'CSS': '#563d7c',
  'SCSS': '#c6538c', 'Vue': '#41b883', 'Svelte': '#ff3e00',
  'Dockerfile': '#384d54', 'HCL': '#844FBA', 'YAML': '#cb171e',
  'JSON': '#292929', 'Markdown': '#083fa1', 'SQL': '#e38c00',
  'GraphQL': '#e10098', 'Lua': '#000080', 'Elixir': '#6e4a7e',
  'Haskell': '#5e5086', 'R': '#198CE7', 'MATLAB': '#e16737'
};

// ── File extension → language mapping ──
const EXT_LANGUAGE = {
  '.js': 'JavaScript', '.jsx': 'JavaScript', '.mjs': 'JavaScript', '.cjs': 'JavaScript',
  '.ts': 'TypeScript', '.tsx': 'TypeScript', '.mts': 'TypeScript',
  '.py': 'Python', '.pyw': 'Python',
  '.java': 'Java', '.go': 'Go', '.rs': 'Rust',
  '.rb': 'Ruby', '.php': 'PHP',
  '.cs': 'C#', '.cpp': 'C++', '.cc': 'C++', '.cxx': 'C++',
  '.c': 'C', '.h': 'C', '.hpp': 'C++',
  '.swift': 'Swift', '.kt': 'Kotlin', '.kts': 'Kotlin',
  '.dart': 'Dart', '.scala': 'Scala',
  '.sh': 'Shell', '.bash': 'Shell', '.zsh': 'Shell',
  '.html': 'HTML', '.htm': 'HTML',
  '.css': 'CSS', '.scss': 'SCSS', '.sass': 'SCSS', '.less': 'CSS',
  '.vue': 'Vue', '.svelte': 'Svelte',
  '.sql': 'SQL', '.graphql': 'GraphQL', '.gql': 'GraphQL',
  '.yaml': 'YAML', '.yml': 'YAML', '.json': 'JSON',
  '.md': 'Markdown', '.mdx': 'Markdown',
  '.lua': 'Lua', '.ex': 'Elixir', '.exs': 'Elixir',
  '.hs': 'Haskell', '.r': 'R', '.R': 'R',
  '.tf': 'HCL', '.hcl': 'HCL',
};

// ── Known dependency categories ──
const DEPENDENCY_CATEGORIES = {
  'react': 'framework', 'next': 'framework', 'vue': 'framework', 'nuxt': 'framework',
  'angular': 'framework', 'svelte': 'framework', 'express': 'framework',
  'fastify': 'framework', 'koa': 'framework', 'hapi': 'framework',
  'nestjs': 'framework', '@nestjs/core': 'framework',
  'django': 'framework', 'flask': 'framework', 'fastapi': 'framework',
  'spring-boot': 'framework', 'rails': 'framework', 'laravel': 'framework',
  'mongoose': 'database', 'sequelize': 'database', 'typeorm': 'database',
  'prisma': 'database', '@prisma/client': 'database', 'drizzle-orm': 'database',
  'knex': 'database', 'pg': 'database', 'mysql2': 'database',
  'mongodb': 'database', 'redis': 'database', 'ioredis': 'database',
  'better-sqlite3': 'database', 'sqlite3': 'database',
  'jsonwebtoken': 'auth', 'passport': 'auth', 'bcrypt': 'auth', 'bcryptjs': 'auth',
  'argon2': 'auth', 'next-auth': 'auth', '@auth/core': 'auth',
  'google-auth-library': 'auth', 'oauth': 'auth',
  'tailwindcss': 'ui', 'styled-components': 'ui', '@emotion/react': 'ui',
  '@mui/material': 'ui', '@chakra-ui/react': 'ui', 'antd': 'ui',
  'framer-motion': 'ui', 'gsap': 'ui', 'lucide-react': 'ui',
  'recharts': 'ui', 'd3': 'ui', 'chart.js': 'ui',
  'jest': 'testing', 'vitest': 'testing', 'mocha': 'testing', 'chai': 'testing',
  '@testing-library/react': 'testing', 'cypress': 'testing', 'playwright': 'testing',
  'supertest': 'testing', 'pytest': 'testing',
  'vite': 'build', 'webpack': 'build', 'esbuild': 'build', 'rollup': 'build',
  'typescript': 'build', 'eslint': 'build', 'prettier': 'build',
  'nodemon': 'build', 'ts-node': 'build',
  'aws-sdk': 'cloud', '@aws-sdk/client-s3': 'cloud', '@aws-sdk/client-kms': 'cloud',
  'firebase': 'cloud', 'firebase-admin': 'cloud',
  '@supabase/supabase-js': 'cloud', '@google-cloud/storage': 'cloud',
  'stripe': 'payment', 'razorpay': 'payment', '@paypal/checkout-server-sdk': 'payment',
  'nodemailer': 'email', 'resend': 'email', '@sendgrid/mail': 'email',
  'mailgun-js': 'email',
  'cloudinary': 'storage', 'multer': 'storage',
  'openai': 'ai', '@anthropic-ai/sdk': 'ai', '@google/genai': 'ai',
  'groq-sdk': 'ai', 'langchain': 'ai',
  'socket.io': 'realtime', 'socket.io-client': 'realtime', 'ws': 'realtime',
  'axios': 'http', 'node-fetch': 'http', 'got': 'http', 'superagent': 'http',
  '@reduxjs/toolkit': 'state', 'react-redux': 'state', 'zustand': 'state',
  'recoil': 'state', 'mobx': 'state', 'jotai': 'state', 'valtio': 'state',
  'zod': 'validation', 'joi': 'validation', 'yup': 'validation',
  'class-validator': 'validation', 'validator': 'validation',
  'bullmq': 'queue', 'bull': 'queue', 'amqplib': 'queue', 'bee-queue': 'queue',
};

// ── External service detection from dependencies ──
const EXTERNAL_SERVICE_MAP = {
  'openai': { name: 'OpenAI', category: 'ai', purpose: 'AI text generation' },
  '@anthropic-ai/sdk': { name: 'Anthropic', category: 'ai', purpose: 'AI text generation' },
  '@google/genai': { name: 'Google AI', category: 'ai', purpose: 'AI text generation' },
  'groq-sdk': { name: 'Groq', category: 'ai', purpose: 'AI inference' },
  'stripe': { name: 'Stripe', category: 'payment', purpose: 'Payment processing' },
  'razorpay': { name: 'Razorpay', category: 'payment', purpose: 'Payment processing' },
  '@aws-sdk/client-s3': { name: 'AWS S3', category: 'cloud', purpose: 'File storage' },
  '@aws-sdk/client-kms': { name: 'AWS KMS', category: 'cloud', purpose: 'Key management' },
  'firebase': { name: 'Firebase', category: 'cloud', purpose: 'Backend-as-a-Service' },
  'firebase-admin': { name: 'Firebase Admin', category: 'cloud', purpose: 'Server-side Firebase' },
  '@supabase/supabase-js': { name: 'Supabase', category: 'cloud', purpose: 'Backend-as-a-Service' },
  'cloudinary': { name: 'Cloudinary', category: 'storage', purpose: 'Media management' },
  'nodemailer': { name: 'Nodemailer (SMTP)', category: 'email', purpose: 'Email delivery' },
  'resend': { name: 'Resend', category: 'email', purpose: 'Email delivery' },
  '@sendgrid/mail': { name: 'SendGrid', category: 'email', purpose: 'Email delivery' },
  'google-auth-library': { name: 'Google OAuth', category: 'auth', purpose: 'Google authentication' },
  'socket.io': { name: 'Socket.IO', category: 'other', purpose: 'Real-time communication' },
  'elevenlabs': { name: 'ElevenLabs', category: 'ai', purpose: 'Text-to-speech' },
};

// ── Database detection from dependencies ──
const DATABASE_MAP = {
  'mongoose': { name: 'MongoDB', type: 'mongodb', orm: 'Mongoose' },
  'mongodb': { name: 'MongoDB', type: 'mongodb', orm: 'Native Driver' },
  'pg': { name: 'PostgreSQL', type: 'postgresql', orm: 'pg' },
  'mysql2': { name: 'MySQL', type: 'mysql', orm: 'mysql2' },
  'sequelize': { name: 'SQL Database', type: 'postgresql', orm: 'Sequelize' },
  'typeorm': { name: 'SQL Database', type: 'postgresql', orm: 'TypeORM' },
  '@prisma/client': { name: 'SQL Database', type: 'postgresql', orm: 'Prisma' },
  'prisma': { name: 'SQL Database', type: 'postgresql', orm: 'Prisma' },
  'drizzle-orm': { name: 'SQL Database', type: 'postgresql', orm: 'Drizzle' },
  'knex': { name: 'SQL Database', type: 'postgresql', orm: 'Knex' },
  'better-sqlite3': { name: 'SQLite', type: 'sqlite', orm: 'better-sqlite3' },
  'sqlite3': { name: 'SQLite', type: 'sqlite', orm: 'sqlite3' },
  'redis': { name: 'Redis', type: 'redis', orm: 'redis' },
  'ioredis': { name: 'Redis', type: 'redis', orm: 'ioredis' },
};

// ── Auth library detection ──
const AUTH_LIBRARIES = {
  'jsonwebtoken': 'JWT',
  'passport': 'OAuth/Passport',
  'bcrypt': 'Password hashing',
  'bcryptjs': 'Password hashing',
  'argon2': 'Password hashing',
  'next-auth': 'NextAuth.js',
  '@auth/core': 'Auth.js',
  'google-auth-library': 'Google OAuth',
  'express-session': 'Sessions',
  'cookie-session': 'Sessions',
  'connect-redis': 'Redis sessions',
};

// ═══════════════════════════════════════════════
//  MAIN PIPELINE
// ═══════════════════════════════════════════════

async function runAnalysis(analysis, owner, name, installationId, defaultBranch) {
  const ArchitectureAnalysis = require("../models/architectureAnalysis");
  const steps = [
    'fetch_metadata', 'fetch_tree', 'detect_files',
    'analyze_languages', 'analyze_dependencies', 'detect_services',
    'detect_databases', 'analyze_security', 'detect_flows',
    'detect_data_models', 'build_architecture'
  ];

  async function updateProgress(step, idx) {
    analysis.progress = {
      currentStep: step,
      completedSteps: steps.slice(0, idx),
      totalSteps: steps.length,
      percentage: Math.round((idx / steps.length) * 100)
    };
    await analysis.save();
  }

  try {
    // Step 1: Fetch repository metadata
    await updateProgress('fetch_metadata', 0);
    const repoInfo = await githubService.getRepositoryInfo(installationId, owner, name);
    analysis.repositoryMeta = {
      name: repoInfo.name,
      owner: repoInfo.owner?.login || owner,
      fullName: repoInfo.full_name,
      defaultBranch: repoInfo.default_branch || defaultBranch,
      url: repoInfo.html_url,
      visibility: repoInfo.private ? 'private' : 'public',
      description: repoInfo.description,
      size: repoInfo.size,
      primaryLanguage: repoInfo.language
    };
    analysis.commitSha = repoInfo.default_branch || defaultBranch;

    // Try to get actual HEAD sha
    try {
      const { getInstallationCommits } = githubService;
      const headResult = await getInstallationCommits(installationId, owner, name, repoInfo.default_branch, 1, 1);
      if (headResult.commits && headResult.commits.length > 0) {
        analysis.commitSha = headResult.commits[0].sha;
      }
    } catch (e) { /* non-critical */ }

    // Step 2: Fetch repository tree
    await updateProgress('fetch_tree', 1);
    const branch = repoInfo.default_branch || defaultBranch;
    const treeData = await githubService.getRepositoryTree(installationId, owner, name, branch);
    const rawTree = treeData.tree || [];

    // Step 3: Detect important files and filter tree
    await updateProgress('detect_files', 2);
    const { filteredTree, importantFiles } = filterAndClassifyTree(rawTree);

    // Step 4: Analyze languages
    await updateProgress('analyze_languages', 3);
    const languages = await analyzeLanguages(installationId, owner, name, filteredTree);

    // Step 5: Fetch important files and analyze dependencies
    await updateProgress('analyze_dependencies', 4);
    const { dependencies, detectedApps } = await analyzeDependenciesAndAPIs(
      installationId, owner, name, branch, importantFiles, filteredTree
    );

    // Advanced API & Flow Analysis
    const flowAnalyzer = new ApiFlowAnalyzer(filteredTree, githubService, installationId, owner, name, branch);
    const apis = await flowAnalyzer.analyzeAPIs();

    // Step 6: Detect services / applications
    await updateProgress('detect_services', 5);
    const { applications, modules } = detectApplicationsAndModules(filteredTree, importantFiles, dependencies);
    const mergedApps = mergeApplications(applications, detectedApps);

    // Step 7: Detect databases & external services
    await updateProgress('detect_databases', 6);
    const databases = detectDatabases(dependencies);
    const externalServices = detectExternalServices(dependencies, mergedApps);
    const infrastructure = detectInfrastructure(filteredTree, importantFiles);

    // Step 8: Analyze security
    await updateProgress('analyze_security', 7);
    const security = analyzeSecurity(dependencies, filteredTree, apis);

    // Step 9: Detect flows
    await updateProgress('detect_flows', 8);
    const flows = await flowAnalyzer.buildFlows(apis, databases, externalServices);

    // Step 10: Detect data models
    await updateProgress('detect_data_models', 9);
    const dataModels = await detectDataModels(installationId, owner, name, branch, filteredTree, databases);

    // Step 11: Build final architecture + overview
    await updateProgress('build_architecture', 10);
    const relationships = buildRelationships(mergedApps, databases, externalServices, infrastructure, dependencies);
    const overview = buildOverview(mergedApps, modules, languages, dependencies, [], databases, externalServices, infrastructure, filteredTree);

    analysis.architecture = {
      overview,
      applications: mergedApps,
      languages,
      files: filteredTree.slice(0, 2000),
      modules,
      dependencies,
      databases,
      externalServices,
      infrastructure,
      relationships,
      security,
      flows,
      dataModels,
      diagnostics: flowAnalyzer.diagnostics
    };

    analysis.status = 'completed';
    analysis.analyzedAt = new Date();
    analysis.progress = {
      currentStep: null,
      completedSteps: steps,
      totalSteps: steps.length,
      percentage: 100
    };
    await analysis.save();

    return analysis;

  } catch (error) {
    console.error(`Architecture analysis failed for ${owner}/${name}:`, error);
    analysis.status = 'failed';
    analysis.error = error.message || 'Analysis failed';
    await analysis.save();
    throw error;
  }
}

// ═══════════════════════════════════════════════
//  EXISTING ANALYZERS (preserved)
// ═══════════════════════════════════════════════

function filterAndClassifyTree(rawTree) {
  const filteredTree = [];
  const importantFiles = [];

  for (const item of rawTree) {
    const path = item.path;
    const parts = path.split('/');
    if (parts.some(p => EXCLUDED_DIRS.has(p))) continue;
    const fileName = parts[parts.length - 1];
    if (SECRET_FILES.has(fileName)) continue;
    if (fileName.startsWith('.env') && fileName !== '.env.example') continue;
    const ext = getExtension(fileName);
    if (['.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.eot', '.mp4', '.webm', '.mp3', '.wav', '.zip', '.tar', '.gz', '.pdf', '.exe', '.dll', '.so', '.dylib'].includes(ext)) continue;

    const language = EXT_LANGUAGE[ext] || null;
    const category = classifyFile(path, fileName, ext);
    const isImportant = IMPORTANT_FILES.includes(fileName) ||
      IMPORTANT_DIR_PATTERNS.some(p => path.includes(p));

    const fileEntry = {
      path,
      type: item.type === 'tree' ? 'dir' : 'file',
      size: item.size || 0,
      language,
      category,
      isImportant,
      semanticRole: getSemanticRole(path, parts)
    };

    filteredTree.push(fileEntry);

    if (isImportant && item.type === 'blob') {
      importantFiles.push({ ...fileEntry, sha: item.sha });
    }
  }

  return { filteredTree, importantFiles };
}

function classifyFile(path, fileName, ext) {
  const lowerPath = path.toLowerCase();
  if (lowerPath.includes('test') || lowerPath.includes('spec') || lowerPath.includes('__tests__')) return 'test';
  if (fileName === 'Dockerfile' || fileName.endsWith('.dockerfile') || lowerPath.includes('docker-compose') || lowerPath.includes('compose.y')) return 'infrastructure';
  if (lowerPath.includes('.github/') || fileName === 'Makefile' || lowerPath.includes('terraform') || lowerPath.includes('k8s') || fileName === 'nginx.conf') return 'infrastructure';
  if (['.md', '.txt', '.rst'].includes(ext)) return 'documentation';
  if (['.json', '.yaml', '.yml', '.toml', '.ini', '.cfg', '.conf'].includes(ext) || fileName.startsWith('.')) return 'config';
  if (fileName === 'package-lock.json' || fileName === 'yarn.lock' || fileName === 'pnpm-lock.yaml' || fileName === 'Gemfile.lock' || fileName === 'Cargo.lock' || fileName === 'go.sum' || fileName === 'composer.lock') return 'dependency';
  if (lowerPath.includes('/dist/') || lowerPath.includes('/build/') || lowerPath.includes('/out/')) return 'build';
  if (lowerPath.includes('/assets/') || lowerPath.includes('/public/') || lowerPath.includes('/static/')) return 'assets';
  if (['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.go', '.rs', '.rb', '.php', '.cs', '.cpp', '.c', '.swift', '.kt', '.dart', '.scala', '.ex', '.exs', '.hs', '.lua', '.vue', '.svelte'].includes(ext)) return 'source';
  return 'other';
}

function getSemanticRole(path, parts) {
  const lowerParts = parts.map(p => p.toLowerCase());
  const fileName = lowerParts[lowerParts.length - 1];
  
  if (lowerParts.includes('routes') || lowerParts.includes('router') || fileName.includes('route')) return 'ROUTE';
  if (lowerParts.includes('controllers') || lowerParts.includes('controller') || fileName.includes('controller')) return 'CONTROLLER';
  if (lowerParts.includes('services') || lowerParts.includes('service') || fileName.includes('service')) return 'SERVICE';
  if (lowerParts.includes('middleware') || lowerParts.includes('middlewares') || fileName.includes('middleware')) return 'MIDDLEWARE';
  if (lowerParts.includes('models') || lowerParts.includes('model') || lowerParts.includes('schemas') || fileName.includes('model') || fileName.includes('schema')) return 'MODEL';
  if (lowerParts.includes('components') || lowerParts.includes('component') || fileName.includes('component')) return 'COMPONENT';
  if (lowerParts.includes('hooks') || lowerParts.includes('hook') || fileName.includes('use')) return 'HOOK';
  if (lowerParts.includes('utils') || lowerParts.includes('helpers') || lowerParts.includes('lib') || fileName.includes('util')) return 'UTILITY';
  if (lowerParts.includes('pages') || lowerParts.includes('views') || fileName.includes('page') || fileName.includes('screen')) return 'PAGE';
  if (lowerParts.includes('api') || fileName.includes('api')) return 'API';
  if (lowerParts.includes('config') || lowerParts.includes('configs') || fileName.includes('config')) return 'CONFIG';
  if (lowerParts.includes('workers') || lowerParts.includes('jobs') || lowerParts.includes('queues') || fileName.includes('worker') || fileName.includes('job')) return 'WORKER';
  if (lowerParts.includes('test') || lowerParts.includes('tests') || lowerParts.includes('__tests__') || fileName.includes('test') || fileName.includes('spec')) return 'TEST';
  if (lowerParts.includes('prisma') || lowerParts.includes('migrations') || lowerParts.includes('seeds')) return 'DATABASE';
  if (lowerParts.includes('validators') || lowerParts.includes('validation') || fileName.includes('validator')) return 'VALIDATOR';
  if (lowerParts.includes('repositories') || lowerParts.includes('repo') || fileName.includes('repository')) return 'REPOSITORY';
  
  if (path.toLowerCase().includes('entry') || fileName === 'main.ts' || fileName === 'index.ts' || fileName === 'server.ts' || fileName === 'app.ts' || fileName === 'main.tsx' || fileName === 'index.js') return 'ENTRY_POINT';
  
  return 'UNKNOWN';
}

function getExtension(fileName) {
  const lastDot = fileName.lastIndexOf('.');
  if (lastDot === -1 || lastDot === 0) return '';
  return fileName.substring(lastDot).toLowerCase();
}

async function analyzeLanguages(installationId, owner, name, filteredTree) {
  const ghLanguages = await githubService.getRepositoryLanguages(installationId, owner, name);
  const totalBytes = Object.values(ghLanguages).reduce((s, v) => s + v, 0);

  if (totalBytes > 0) {
    const fileCounts = {};
    for (const f of filteredTree) {
      if (f.language && f.type === 'file') {
        fileCounts[f.language] = (fileCounts[f.language] || 0) + 1;
      }
    }
    return Object.entries(ghLanguages)
      .map(([lang, bytes]) => ({
        name: lang,
        bytes,
        percentage: parseFloat(((bytes / totalBytes) * 100).toFixed(1)),
        fileCount: fileCounts[lang] || 0,
        color: LANGUAGE_COLORS[lang] || '#808080'
      }))
      .sort((a, b) => b.bytes - a.bytes);
  }

  const langBytes = {};
  const langFiles = {};
  for (const f of filteredTree) {
    if (f.language && f.type === 'file' && f.category === 'source') {
      langBytes[f.language] = (langBytes[f.language] || 0) + (f.size || 0);
      langFiles[f.language] = (langFiles[f.language] || 0) + 1;
    }
  }
  const total = Object.values(langBytes).reduce((s, v) => s + v, 0) || 1;
  return Object.entries(langBytes)
    .map(([lang, bytes]) => ({
      name: lang,
      bytes,
      percentage: parseFloat(((bytes / total) * 100).toFixed(1)),
      fileCount: langFiles[lang] || 0,
      color: LANGUAGE_COLORS[lang] || '#808080'
    }))
    .sort((a, b) => b.bytes - a.bytes);
}

async function analyzeDependenciesAndAPIs(installationId, owner, name, branch, importantFiles, filteredTree) {
  const allDeps = [];
  const apis = [];
  const detectedApps = [];

  const packageJsonFiles = importantFiles.filter(f => f.path.endsWith('package.json'));

  for (const pkgFile of packageJsonFiles) {
    try {
      const content = await githubService.getFileContent(installationId, owner, name, pkgFile.path, branch);
      if (!content) continue;
      const pkg = typeof content === 'string' ? JSON.parse(content) : content;
      const appPath = pkgFile.path.replace('/package.json', '') || '.';
      const appName = pkg.name || appPath;

      let appType = 'unknown';
      const allPkgDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
      if (allPkgDeps['next'] || allPkgDeps['react'] || allPkgDeps['vue'] || allPkgDeps['@angular/core'] || allPkgDeps['svelte']) {
        appType = 'frontend';
      } else if (allPkgDeps['express'] || allPkgDeps['fastify'] || allPkgDeps['koa'] || allPkgDeps['@nestjs/core'] || allPkgDeps['hapi']) {
        appType = 'backend';
      }
      if (allPkgDeps['next'] && allPkgDeps['express']) appType = 'fullstack';

      detectedApps.push({
        id: `app-${appPath.replace(/[^a-zA-Z0-9]/g, '-')}`,
        name: appName,
        type: appType,
        path: appPath,
        framework: detectFramework(allPkgDeps),
        evidence: [pkgFile.path],
        confidence: 0.9
      });

      if (pkg.dependencies) {
        for (const [dep, version] of Object.entries(pkg.dependencies)) {
          allDeps.push({
            name: dep, version,
            type: 'runtime',
            application: appName,
            category: DEPENDENCY_CATEGORIES[dep] || 'other',
            description: null
          });
        }
      }
      if (pkg.devDependencies) {
        for (const [dep, version] of Object.entries(pkg.devDependencies)) {
          allDeps.push({
            name: dep, version,
            type: 'development',
            application: appName,
            category: DEPENDENCY_CATEGORIES[dep] || 'other',
            description: null
          });
        }
      }
    } catch (err) {
      console.warn(`Failed to parse ${pkgFile.path}:`, err.message);
    }
  }

  // Python requirements
  const requirementsFiles = importantFiles.filter(f =>
    f.path.endsWith('requirements.txt') || f.path.endsWith('pyproject.toml') || f.path.endsWith('Pipfile')
  );
  for (const reqFile of requirementsFiles) {
    try {
      const content = await githubService.getFileContent(installationId, owner, name, reqFile.path, branch);
      if (!content || typeof content !== 'string') continue;
      const appPath = reqFile.path.replace(/\/[^/]+$/, '') || '.';
      if (reqFile.path.endsWith('requirements.txt')) {
        const lines = content.split('\n').filter(l => l.trim() && !l.startsWith('#'));
        for (const line of lines) {
          const [dep] = line.split(/[>=<!\s]/);
          if (dep) {
            allDeps.push({
              name: dep.trim(), version: line.replace(dep, '').trim() || '*',
              type: 'runtime', application: appPath,
              category: 'other', description: null
            });
          }
        }
        detectedApps.push({
          id: `app-py-${appPath.replace(/[^a-zA-Z0-9]/g, '-')}`,
          name: appPath, type: 'backend', path: appPath,
          framework: content.includes('django') ? 'Django' : content.includes('flask') ? 'Flask' : content.includes('fastapi') ? 'FastAPI' : null,
          evidence: [reqFile.path], confidence: 0.8
        });
      }
    } catch (err) {
      console.warn(`Failed to parse ${reqFile.path}:`, err.message);
    }
  }

  return { dependencies: allDeps, detectedApps };
}

function detectFramework(deps) {
  if (deps['next']) return 'Next.js';
  if (deps['nuxt']) return 'Nuxt';
  if (deps['@angular/core']) return 'Angular';
  if (deps['svelte']) return 'Svelte';
  if (deps['vue']) return 'Vue.js';
  if (deps['react']) return 'React';
  if (deps['@nestjs/core']) return 'NestJS';
  if (deps['fastify']) return 'Fastify';
  if (deps['koa']) return 'Koa';
  if (deps['express']) return 'Express';
  return null;
}

function detectExpressRoutes(content, filePath) {
  const routes = [];
  const routePattern = /(?:\b\w+)\.(get|post|put|patch|delete|use)\s*\(\s*['"`]([^'"`]+)['"`]/gi;
  let match;
  while ((match = routePattern.exec(content)) !== null) {
    routes.push({
      method: match[1].toUpperCase(),
      path: match[2],
      handler: null,
      controller: null,
      service: null,
      file: filePath,
      authentication: content.includes('userAuth') || content.includes('requireAuth') || content.includes('authenticate') ? 'JWT' : null,
      evidence: [filePath]
    });
  }
  return routes;
}

function detectApplicationsAndModules(filteredTree, importantFiles, dependencies) {
  const applications = [];
  const domainGroups = {}; 

  for (const f of filteredTree) {
    if (f.type !== 'file') continue;

    const parts = f.path.split('/');
    const fileName = parts[parts.length - 1];
    
    // Assign proper role
    f.semanticRole = getSemanticRole(f.path, parts);

    if (f.category !== 'source') continue;

    let domain = null;

    // 1. Feature-sliced folders
    const moduleKeywords = ['modules', 'features', 'domains', 'api'];
    for (let i = 0; i < parts.length - 1; i++) {
      if (moduleKeywords.includes(parts[i].toLowerCase()) && parts[i+1]) {
        domain = parts[i+1];
        break;
      }
    }

    // 2. Filename-based parsing
    if (!domain) {
      const baseName = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
      if (['index', 'main', 'page', 'layout', 'server', 'app'].includes(baseName.toLowerCase())) {
        if (parts.length >= 2) domain = parts[parts.length - 2];
      } else {
        let cleanName = baseName.toLowerCase()
          .replace(/[-_.]?(controller|service|route|router|model|schema|repository|repo|manager|handler|validator|middleware|client|api|dto|entity|component|hook|util)$/i, '');
        
        if (cleanName.length > 2) {
            domain = cleanName;
        } else {
            domain = baseName.toLowerCase();
        }
      }
    }

    if (domain) {
      const normalizedDomain = domain.toLowerCase().replace(/[^a-z0-9]/g, '');
      const ignoreDomains = ['src', 'app', 'lib', 'components', 'utils', 'shared', 'core', 'public', 'pages', 'api', 'server', 'client', 'frontend', 'backend', 'models', 'controllers', 'routes', 'services', 'hooks', 'views'];
      if (normalizedDomain.length > 2 && !ignoreDomains.includes(normalizedDomain)) {
        if (!domainGroups[normalizedDomain]) domainGroups[normalizedDomain] = { name: domain, files: [] };
        domainGroups[normalizedDomain].files.push(f);
      }
    }
  }

  const modules = [];
  
  for (const [key, group] of Object.entries(domainGroups)) {
    const roles = new Set(group.files.map(f => f.semanticRole));
    const isSignificant = group.files.length >= 2 || roles.has('CONTROLLER') || roles.has('SERVICE') || roles.has('ROUTE') || roles.has('MODEL') || roles.has('PAGE') || roles.has('COMPONENT');

    if (isSignificant) {
      const modId = `mod-${key}`;
      
      let type = 'shared';
      const isFrontend = group.files.some(f => f.path.toLowerCase().includes('frontend') || f.path.toLowerCase().includes('client') || f.path.toLowerCase().includes('ui') || f.path.includes('components') || f.path.includes('pages'));
      const isBackend = group.files.some(f => f.path.toLowerCase().includes('backend') || f.path.toLowerCase().includes('server') || f.path.toLowerCase().includes('api') || f.path.includes('controllers') || f.path.includes('models'));
      
      if (isFrontend && !isBackend) type = 'frontend';
      else if (isBackend && !isFrontend) type = 'backend';

      const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      let purpose = `Handles ${capitalize(group.name)} functionality.`;
      if (roles.has('CONTROLLER') || roles.has('ROUTE')) purpose += ' Exposes API endpoints.';
      if (roles.has('MODEL') || roles.has('DATABASE')) purpose += ' Manages data models.';
      if (roles.has('COMPONENT') || roles.has('PAGE')) purpose += ' Renders user interface.';

      group.files.forEach(f => f.moduleId = modId);

      modules.push({
        id: modId,
        name: capitalize(group.name),
        type,
        purpose,
        files: group.files.map(f => f.path),
        fileCount: group.files.length,
        evidence: group.files.map(f => f.path).slice(0, 5)
      });
    }
  }

  modules.sort((a, b) => b.fileCount - a.fileCount);

  return { applications, modules };
}

function mergeApplications(fromTree, fromDeps) {
  const merged = [...fromDeps];
  for (const app of fromTree) {
    if (!merged.find(a => a.path === app.path)) {
      merged.push(app);
    }
  }
  return merged;
}

function detectDatabases(dependencies) {
  const databases = [];
  const seen = new Set();
  for (const dep of dependencies) {
    const dbInfo = DATABASE_MAP[dep.name];
    if (dbInfo && !seen.has(dbInfo.type)) {
      seen.add(dbInfo.type);
      databases.push({
        id: `db-${dbInfo.type}`,
        name: dbInfo.name,
        type: dbInfo.type,
        orm: dbInfo.orm,
        evidence: [`Dependency: ${dep.name}@${dep.version}`],
        confidence: 0.9
      });
    }
  }
  return databases;
}

function detectExternalServices(dependencies, applications = []) {
  const services = [];
  const seen = new Set();
  for (const dep of dependencies) {
    const svcInfo = EXTERNAL_SERVICE_MAP[dep.name];
    if (svcInfo && !seen.has(svcInfo.name)) {
      seen.add(svcInfo.name);
      // Determine which app uses this service
      const usedBy = applications
        .filter(app => dep.application === app.name || dep.application === app.path)
        .map(app => app.name);
      
      services.push({
        id: `svc-${svcInfo.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
        name: svcInfo.name,
        category: svcInfo.category,
        sdk: dep.name,
        evidence: [`Dependency: ${dep.name}@${dep.version}`],
        confidence: 0.85,
        usedBy: usedBy.length > 0 ? usedBy : [dep.application],
        purpose: svcInfo.purpose || null
      });
    }
  }
  return services;
}

function detectInfrastructure(filteredTree, importantFiles) {
  const infra = [];
  const seen = new Set();

  const dockerFiles = filteredTree.filter(f => f.path.includes('Dockerfile') || f.path.includes('docker-compose') || f.path.includes('compose.y'));
  if (dockerFiles.length > 0 && !seen.has('docker')) {
    seen.add('docker');
    infra.push({
      id: 'infra-docker',
      name: 'Docker',
      type: dockerFiles.some(f => f.path.includes('compose')) ? 'docker_compose' : 'docker',
      files: dockerFiles.map(f => f.path),
      evidence: dockerFiles.map(f => f.path)
    });
  }

  const nginxFiles = filteredTree.filter(f => f.path.includes('nginx'));
  if (nginxFiles.length > 0 && !seen.has('nginx')) {
    seen.add('nginx');
    infra.push({
      id: 'infra-nginx', name: 'Nginx', type: 'nginx',
      files: nginxFiles.map(f => f.path), evidence: nginxFiles.map(f => f.path)
    });
  }

  const ghActions = filteredTree.filter(f => f.path.includes('.github/workflows'));
  if (ghActions.length > 0 && !seen.has('github_actions')) {
    seen.add('github_actions');
    infra.push({
      id: 'infra-github-actions', name: 'GitHub Actions', type: 'github_actions',
      files: ghActions.map(f => f.path), evidence: ghActions.map(f => f.path)
    });
  }

  const terraformFiles = filteredTree.filter(f => f.path.includes('terraform') || f.path.endsWith('.tf'));
  if (terraformFiles.length > 0 && !seen.has('terraform')) {
    seen.add('terraform');
    infra.push({
      id: 'infra-terraform', name: 'Terraform', type: 'terraform',
      files: terraformFiles.map(f => f.path), evidence: terraformFiles.map(f => f.path)
    });
  }

  const k8sFiles = filteredTree.filter(f => f.path.includes('k8s') || f.path.includes('kubernetes') || f.path.includes('helm') || f.path.includes('charts'));
  if (k8sFiles.length > 0 && !seen.has('kubernetes')) {
    seen.add('kubernetes');
    infra.push({
      id: 'infra-kubernetes', name: 'Kubernetes', type: 'kubernetes',
      files: k8sFiles.map(f => f.path), evidence: k8sFiles.map(f => f.path)
    });
  }

  return infra;
}

function buildRelationships(applications, databases, externalServices, infrastructure, dependencies) {
  const relationships = [];

  // Application → Database
  for (const app of applications) {
    for (const db of databases) {
      const appDeps = dependencies.filter(d => d.application === app.name || d.application === app.path);
      const hasDbDep = appDeps.some(d => DATABASE_MAP[d.name]?.type === db.type);
      if (hasDbDep) {
        relationships.push({
          source: app.id, target: db.id, type: 'database',
          evidence: [`${app.name} uses ${db.orm}`],
          confidence: 0.9, label: db.orm || 'Database'
        });
      }
    }
  }

  // Application → External Service
  for (const app of applications) {
    for (const svc of externalServices) {
      const appDeps = dependencies.filter(d => d.application === app.name || d.application === app.path);
      const hasSvcDep = appDeps.some(d => EXTERNAL_SERVICE_MAP[d.name]?.name === svc.name);
      if (hasSvcDep) {
        relationships.push({
          source: app.id, target: svc.id, type: 'sdk',
          evidence: [`${app.name} uses ${svc.sdk}`],
          confidence: 0.85, label: svc.name
        });
      }
    }
  }

  // Frontend → Backend
  const frontendApps = applications.filter(a => a.type === 'frontend');
  const backendApps = applications.filter(a => a.type === 'backend');
  for (const fe of frontendApps) {
    for (const be of backendApps) {
      relationships.push({
        source: fe.id, target: be.id, type: 'http',
        evidence: ['Frontend-backend architecture pattern'],
        confidence: 0.7, label: 'API'
      });
    }
  }

  // Application → Infrastructure
  for (const app of applications) {
    for (const inf of infrastructure) {
      if (inf.files.some(f => {
        const appPath = app.path === '.' ? '' : app.path;
        return f.startsWith(appPath);
      })) {
        relationships.push({
          source: app.id, target: inf.id, type: 'config',
          evidence: inf.files, confidence: 0.75, label: inf.name
        });
      }
    }
  }

  return relationships;
}

// ═══════════════════════════════════════════════
//  NEW ANALYZERS (v2.0)
// ═══════════════════════════════════════════════

/**
 * SecurityAnalyzer — detect auth mechanisms, middleware, protected routes
 */
function analyzeSecurity(dependencies, filteredTree, apis) {
  const security = {
    authMechanism: null,
    authLibraries: [],
    middlewareFiles: [],
    protectedRoutes: [],
    publicRoutes: [],
    hasRBAC: false,
    hasOAuth: false,
    hasJWT: false,
    hasSessions: false,
    evidence: []
  };

  // Detect auth libraries from dependencies
  for (const dep of dependencies) {
    const authInfo = AUTH_LIBRARIES[dep.name];
    if (authInfo) {
      security.authLibraries.push(dep.name);
      security.evidence.push(`Dependency: ${dep.name}@${dep.version}`);
    }
  }

  // Determine primary auth mechanism
  const hasJWT = dependencies.some(d => d.name === 'jsonwebtoken');
  const hasPassport = dependencies.some(d => d.name === 'passport');
  const hasSession = dependencies.some(d => ['express-session', 'cookie-session'].includes(d.name));
  const hasGoogleAuth = dependencies.some(d => d.name === 'google-auth-library');

  security.hasJWT = hasJWT;
  security.hasOAuth = hasPassport || hasGoogleAuth;
  security.hasSessions = hasSession;

  if (hasJWT) security.authMechanism = 'JWT';
  else if (hasPassport) security.authMechanism = 'OAuth/Passport';
  else if (hasSession) security.authMechanism = 'Session';

  // Detect middleware files
  const middlewareFiles = filteredTree.filter(f =>
    f.type === 'file' &&
    (f.semanticRole === 'MIDDLEWARE' || f.path.toLowerCase().includes('middleware')) &&
    f.category === 'source'
  );
  security.middlewareFiles = middlewareFiles.map(f => f.path);

  // Check for RBAC patterns
  const rbacIndicators = filteredTree.filter(f =>
    f.path.toLowerCase().includes('role') ||
    f.path.toLowerCase().includes('permission') ||
    f.path.toLowerCase().includes('rbac') ||
    f.path.toLowerCase().includes('access')
  );
  security.hasRBAC = rbacIndicators.length > 0;

  // Classify routes as protected or public
  for (const api of apis) {
    if (api.authentication) {
      security.protectedRoutes.push({
        path: api.path,
        method: api.method,
        authType: api.authentication,
        file: api.file
      });
    } else {
      security.publicRoutes.push({
        path: api.path,
        method: api.method,
        file: api.file
      });
    }
  }

  return security;
}

/**
 * FlowAnalyzer — infer application flows from routes + controllers + services
 */
function detectFlows(apis, modules, applications, databases, externalServices, filteredTree) {
  const flows = [];

  // Group APIs by domain
  const domainMap = {};
  for (const api of apis) {
    const domain = inferDomain(api.path, api.file);
    if (!domainMap[domain]) domainMap[domain] = [];
    domainMap[domain].push(api);
  }

  for (const [domain, domainApis] of Object.entries(domainMap)) {
    // Generate flows for significant API groups
    for (const api of domainApis) {
      if (api.method === 'USE') continue; // Skip middleware registrations

      const flowName = generateFlowName(api.method, api.path, domain);
      const steps = [];

      // Step 1: Client
      steps.push({
        id: `${domain}-client`,
        type: 'client',
        name: 'Browser / Client',
        file: null,
        detail: `${api.method} ${api.path}`,
        evidence: []
      });

      // Step 2: Route
      steps.push({
        id: `${domain}-route-${api.method}-${api.path}`,
        type: 'route',
        name: `${api.method} ${api.path}`,
        file: api.file,
        detail: `Route handler in ${api.file}`,
        evidence: api.evidence || []
      });

      // Step 3: Middleware (if auth)
      if (api.authentication) {
        steps.push({
          id: `${domain}-middleware`,
          type: 'middleware',
          name: `Auth Middleware (${api.authentication})`,
          file: null,
          detail: `Authentication check: ${api.authentication}`,
          evidence: []
        });
      }

      // Step 4: Controller (look for matching controller file)
      const controllerFile = findRelatedFile(filteredTree, domain, 'CONTROLLER');
      if (controllerFile) {
        steps.push({
          id: `${domain}-controller`,
          type: 'controller',
          name: `${capitalize(domain)} Controller`,
          file: controllerFile.path,
          detail: `Business logic handler`,
          evidence: [controllerFile.path]
        });
      }

      // Step 5: Service (look for matching service file)
      const serviceFile = findRelatedFile(filteredTree, domain, 'SERVICE');
      if (serviceFile) {
        steps.push({
          id: `${domain}-service`,
          type: 'service',
          name: `${capitalize(domain)} Service`,
          file: serviceFile.path,
          detail: `Core business logic`,
          evidence: [serviceFile.path]
        });
      }

      // Step 6: Database (if detected)
      if (databases.length > 0) {
        steps.push({
          id: `${domain}-database`,
          type: 'database',
          name: databases[0].name,
          file: null,
          detail: `Data persistence via ${databases[0].orm || databases[0].type}`,
          evidence: databases[0].evidence || []
        });
      }

      // Step 7: Response
      steps.push({
        id: `${domain}-response`,
        type: 'response',
        name: 'Response',
        file: null,
        detail: `JSON response to client`,
        evidence: []
      });

      flows.push({
        id: `flow-${domain}-${api.method}-${api.path.replace(/[^a-zA-Z0-9]/g, '-')}`,
        name: flowName,
        domain,
        steps,
        evidence: api.evidence || [],
        confidence: controllerFile && serviceFile ? 0.9 : 0.6
      });
    }
  }

  // Deduplicate and keep only the most representative flows per domain
  const deduped = deduplicateFlows(flows);
  return deduped;
}

function inferDomain(path, file) {
  const combined = `${path} ${file || ''}`.toLowerCase();
  
  if (combined.includes('auth') || combined.includes('login') || combined.includes('signup') || combined.includes('register')) return 'auth';
  if (combined.includes('project')) return 'projects';
  if (combined.includes('team')) return 'teams';
  if (combined.includes('user') || combined.includes('profile')) return 'users';
  if (combined.includes('message') || combined.includes('chat') || combined.includes('conversation')) return 'messaging';
  if (combined.includes('issue') || combined.includes('ticket') || combined.includes('bug')) return 'issues';
  if (combined.includes('comment')) return 'comments';
  if (combined.includes('notification')) return 'notifications';
  if (combined.includes('environment') || combined.includes('deploy')) return 'environments';
  if (combined.includes('github') || combined.includes('repo')) return 'github';
  if (combined.includes('file') || combined.includes('upload') || combined.includes('attachment')) return 'files';
  if (combined.includes('payment') || combined.includes('billing') || combined.includes('subscription')) return 'payments';
  if (combined.includes('analytics') || combined.includes('stat')) return 'analytics';
  if (combined.includes('setting') || combined.includes('config') || combined.includes('preference')) return 'settings';
  if (combined.includes('note')) return 'notes';
  if (combined.includes('goal')) return 'goals';
  if (combined.includes('schedule')) return 'schedules';
  if (combined.includes('secret') || combined.includes('vault')) return 'secrets';
  if (combined.includes('contract') || combined.includes('verification')) return 'verification';
  if (combined.includes('explore') || combined.includes('discover')) return 'explore';
  return 'general';
}

function generateFlowName(method, path, domain) {
  const pathParts = path.split('/').filter(Boolean);
  const hasId = pathParts.some(p => p.startsWith(':') || p.startsWith('{'));
  
  const domainLabel = capitalize(domain);
  
  switch (method) {
    case 'GET':
      return hasId ? `Get ${domainLabel} Details` : `List ${domainLabel}`;
    case 'POST':
      if (path.includes('login')) return 'User Login';
      if (path.includes('signup') || path.includes('register')) return 'User Registration';
      if (path.includes('logout')) return 'User Logout';
      return `Create ${domainLabel}`;
    case 'PUT':
    case 'PATCH':
      return `Update ${domainLabel}`;
    case 'DELETE':
      return `Delete ${domainLabel}`;
    default:
      return `${method} ${domainLabel}`;
  }
}

function findRelatedFile(filteredTree, domain, role) {
  const candidates = filteredTree.filter(f =>
    f.type === 'file' &&
    f.category === 'source' &&
    f.semanticRole === role
  );
  
  // Try exact match first
  const exact = candidates.find(f => f.path.toLowerCase().includes(domain.replace(/s$/, '')));
  if (exact) return exact;
  
  // Try partial match
  const partial = candidates.find(f => {
    const fileName = f.path.split('/').pop().toLowerCase();
    return fileName.includes(domain.replace(/s$/, ''));
  });
  return partial || null;
}

function deduplicateFlows(flows) {
  // Keep one representative flow per (domain, method) combination
  const seen = new Map();
  const result = [];
  
  for (const flow of flows) {
    const key = `${flow.domain}-${flow.name}`;
    if (!seen.has(key)) {
      seen.set(key, true);
      result.push(flow);
    }
  }
  
  // Cap at 30 flows to avoid bloat
  return result.slice(0, 30);
}

/**
 * DataModelAnalyzer — detect schemas/models from source
 */
async function detectDataModels(installationId, owner, name, branch, filteredTree, databases) {
  const dataModels = [];
  
  // Find model files
  const modelFiles = filteredTree.filter(f => {
    if (f.type !== 'file' || f.category !== 'source' || (!f.path.endsWith('.js') && !f.path.endsWith('.ts'))) {
      return false;
    }
    const lowerPath = f.path.toLowerCase();
    const fileName = lowerPath.split('/').pop();
    
    // Directory is model/schema/entity
    if (f.semanticRole === 'MODEL' || f.semanticRole === 'DATABASE') return true;
    
    // Filename includes model/schema/entity
    if (fileName.includes('model') || fileName.includes('schema') || fileName.includes('entity')) return true;
    
    return false;
  });

  // Process in batches to avoid rate limits
  const BATCH_SIZE = 10;
  for (let i = 0; i < modelFiles.length; i += BATCH_SIZE) {
    const batch = modelFiles.slice(i, i + BATCH_SIZE);
    await Promise.all(batch.map(async (modelFile) => {
      try {
        const content = await githubService.getFileContent(installationId, owner, name, modelFile.path, branch);
        if (!content || typeof content !== 'string') return;

        // Detect Mongoose schemas
        const mongooseModels = detectMongooseModels(content, modelFile.path, databases);
        dataModels.push(...mongooseModels);

      } catch (err) {
        // Non-critical
      }
    }));
  }

  // Find Prisma schema
  const prismaFile = filteredTree.find(f => f.path.endsWith('schema.prisma'));
  if (prismaFile) {
    try {
      const content = await githubService.getFileContent(installationId, owner, name, prismaFile.path, branch);
      if (content && typeof content === 'string') {
        const prismaModels = detectPrismaModels(content, prismaFile.path, databases);
        dataModels.push(...prismaModels);
      }
    } catch (err) { /* Non-critical */ }
  }

  return dataModels;
}

function parseJSObject(code, startIndex = 0) {
  let pos = startIndex;
  function skipWhitespace() {
    while (pos < code.length) {
      if (/\s/.test(code[pos])) pos++;
      else if (code.startsWith('//', pos)) { while (pos < code.length && code[pos] !== '\n') pos++; }
      else if (code.startsWith('/*', pos)) {
        pos += 2;
        while (pos < code.length && !code.startsWith('*/', pos)) pos++;
        pos += 2;
      } else break;
    }
  }
  function parseValue() {
    skipWhitespace();
    if (pos >= code.length) return null;
    const char = code[pos];
    if (char === '{') return parseObject();
    if (char === '[') return parseArray();
    if (char === "'" || char === '"' || char === '`') return parseString();
    if (/[0-9\-]/.test(char)) return parseNumber();
    return parseIdentifierOrKeyword();
  }
  function parseObject() {
    const obj = {}; pos++; 
    while (pos < code.length) {
      skipWhitespace();
      if (code[pos] === '}') { pos++; return obj; }
      let key;
      if (code[pos] === "'" || code[pos] === '"' || code[pos] === '`') key = parseString();
      else if (/[a-zA-Z0-9_$]/.test(code[pos])) {
        const start = pos;
        while (pos < code.length && /[a-zA-Z0-9_$]/.test(code[pos])) pos++;
        key = code.substring(start, pos);
      } else if (code[pos] === '[') {
        while (pos < code.length && code[pos] !== ']') pos++;
        pos++; key = 'computed';
      } else { pos++; continue; }
      skipWhitespace();
      if (code[pos] === ':') { pos++; obj[key] = parseValue(); }
      else { obj[key] = { type: 'Identifier', name: key }; }
      skipWhitespace();
      if (code[pos] === ',') pos++;
    }
    return obj;
  }
  function parseArray() {
    const arr = []; pos++;
    while (pos < code.length) {
      skipWhitespace();
      if (code[pos] === ']') { pos++; return arr; }
      arr.push(parseValue());
      skipWhitespace();
      if (code[pos] === ',') pos++;
    }
    return arr;
  }
  function parseString() {
    const quote = code[pos]; pos++; let str = "";
    while (pos < code.length && code[pos] !== quote) {
      if (code[pos] === '\\') { pos++; str += code[pos]; }
      else { str += code[pos]; }
      pos++;
    }
    pos++; return str;
  }
  function parseNumber() {
    const start = pos;
    while (pos < code.length && /[0-9\.eE\-]/.test(code[pos])) pos++;
    return parseFloat(code.substring(start, pos));
  }
  function parseIdentifierOrKeyword() {
    const start = pos;
    while (pos < code.length && /[a-zA-Z0-9_$\.]/.test(code[pos])) pos++;
    if (pos === start) {
      pos++; // Prevent infinite loop on unexpected character
    }
    const val = code.substring(start, pos);
    if (val === 'true') return true;
    if (val === 'false') return false;
    if (val === 'null') return null;
    return { type: 'Identifier', name: val };
  }
  return parseValue();
}

function convertAstToFields(obj, prefix = '') {
  let fields = [];
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.type === 'Identifier') return fields;
  
  for (const [key, value] of Object.entries(obj)) {
    if (['timestamps', 'collection', 'toJSON', 'toObject', 'virtuals'].includes(key)) continue;
    const fieldPath = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object') {
      if (Array.isArray(value)) {
        let inner = value[0];
        if (inner && inner.type === 'Identifier') {
          fields.push({ name: fieldPath, type: `[${inner.name}]`, required: false, ref: null });
        } else if (inner && typeof inner === 'object') {
          if (inner.type && inner.type.type === 'Identifier') {
            fields.push({ name: fieldPath, type: `[${inner.type.name}]`, required: inner.required === true, ref: inner.ref || null });
          } else {
            fields.push({ name: fieldPath, type: 'Array', required: false, ref: null });
            fields.push(...convertAstToFields(inner, fieldPath));
          }
        }
      } else if (value.type && value.type.type === 'Identifier') {
        fields.push({
          name: fieldPath, type: value.type.name, required: value.required === true,
          ref: value.ref || null, default: value.default !== undefined ? String(value.default) : null,
          enum: Array.isArray(value.enum) ? value.enum : null
        });
      } else if (value.type === 'Identifier') {
        fields.push({ name: fieldPath, type: value.name, required: false, ref: null });
      } else {
        fields.push(...convertAstToFields(value, fieldPath));
      }
    }
  }
  return fields;
}

function detectMongooseModels(content, filePath, databases) {
  const models = [];
  
  const schemaPattern = /new\s+(?:mongoose\.)?Schema\s*\(\s*\{/g;
  let match;
  
  while ((match = schemaPattern.exec(content)) !== null) {
    const braceIdx = content.indexOf('{', match.index);
    if (braceIdx === -1) continue;
    
    let schemaVarName = null;
    let registeredModelName = null;
    
    // Look backwards to see if assigned to a variable
    const beforeStr = content.substring(Math.max(0, match.index - 50), match.index);
    const varMatch = beforeStr.match(/(?:const|let|var)\s+(\w+)\s*=\s*$/);
    if (varMatch) {
      schemaVarName = varMatch[1];
    }
    
    // Look backwards to see if it's inside mongoose.model("Name", new Schema(...))
    const modelMatch = beforeStr.match(/(?:mongoose\.)?model\s*\(\s*['"`](\w+)['"`]\s*,\s*$/);
    if (modelMatch) {
      registeredModelName = modelMatch[1];
    }
    
    const fallbackName = registeredModelName || (schemaVarName ? schemaVarName.replace(/Schema$/i, '') : 'UnknownModel');
    
    try {
      const ast = parseJSObject(content, braceIdx);
      const fields = convertAstToFields(ast);
      
      const dbType = databases.find(d => d.type === 'mongodb');
      models.push({
        id: `model-${fallbackName.toLowerCase()}`,
        name: capitalize(fallbackName),
        file: filePath,
        database: dbType ? dbType.id : null,
        fields,
        evidence: [filePath],
        confidence: 0.85,
        _schemaVar: schemaVarName
      });
    } catch (e) {}
  }
  
  // Pass 2: Detect model("Name", schemaVar) to link them up and catch models without inline schemas
  const modelPattern2 = /(?:mongoose\.)?model\s*\(\s*['"`](\w+)['"`](?:\s*,\s*(\w+))?/g;
  while ((match = modelPattern2.exec(content)) !== null) {
    const name = match[1];
    const schemaRef = match[2];
    
    const existing = models.find(m => m.name.toLowerCase() === name.toLowerCase() || (schemaRef && m._schemaVar === schemaRef));
    if (existing) {
      existing.name = name; 
      existing.id = `model-${name.toLowerCase()}`;
      existing.confidence = 0.95; 
    } else {
      const dbType = databases.find(d => d.type === 'mongodb');
      models.push({
        id: `model-${name.toLowerCase()}`,
        name,
        file: filePath,
        database: dbType ? dbType.id : null,
        fields: [],
        evidence: [filePath],
        confidence: 0.7
      });
    }
  }

  models.forEach(m => delete m._schemaVar);
  return models;
}

function detectPrismaModels(content, filePath, databases) {
  const models = [];
  const modelPattern = /model\s+(\w+)\s*\{([^}]+)\}/g;
  let match;
  
  while ((match = modelPattern.exec(content)) !== null) {
    const modelName = match[1];
    const body = match[2];
    const fields = [];
    
    const lines = body.split('\n').filter(l => l.trim() && !l.trim().startsWith('//') && !l.trim().startsWith('@@'));
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 2) {
        const fname = parts[0];
        const ftype = parts[1];
        if (fname && !fname.startsWith('@')) {
          fields.push({
            name: fname,
            type: ftype.replace('?', '').replace('[]', ''),
            required: !ftype.includes('?'),
            ref: ftype.includes('@relation') ? 'relation' : null
          });
        }
      }
    }
    
    const dbType = databases[0];
    models.push({
      id: `model-${modelName.toLowerCase()}`,
      name: modelName,
      file: filePath,
      database: dbType ? dbType.id : null,
      fields,
      evidence: [filePath],
      confidence: 0.9
    });
  }
  
  return models;
}

/**
 * OverviewBuilder — compute summary from all analyzed data
 */
function buildOverview(applications, modules, languages, dependencies, apis, databases, externalServices, infrastructure, filteredTree) {
  // Build tech stack string
  const techParts = [];
  
  // Add frameworks from applications
  for (const app of applications) {
    if (app.framework && !techParts.includes(app.framework)) {
      techParts.push(app.framework);
    }
  }
  
  // Add databases
  for (const db of databases) {
    if (!techParts.includes(db.name)) {
      techParts.push(db.name);
    }
  }

  const techStack = techParts.join(' + ') || (languages[0]?.name || 'Unknown');

  // Build technologies list
  const technologies = new Set();
  for (const app of applications) {
    if (app.framework) technologies.add(app.framework);
    if (app.type !== 'unknown') technologies.add(app.type);
  }
  for (const db of databases) technologies.add(db.name);
  for (const svc of externalServices) technologies.add(svc.name);
  for (const inf of infrastructure) technologies.add(inf.name);
  for (const lang of languages.slice(0, 5)) technologies.add(lang.name);

  // Detect entry points
  const entryPoints = [];
  const importantEntries = filteredTree.filter(f =>
    f.isImportant && f.type === 'file' &&
    (f.path.endsWith('index.js') || f.path.endsWith('index.ts') ||
     f.path.endsWith('app.js') || f.path.endsWith('app.ts') ||
     f.path.endsWith('main.js') || f.path.endsWith('main.ts') ||
     f.path.endsWith('server.js') || f.path.endsWith('server.ts') ||
     f.path === 'package.json')
  );
  for (const entry of importantEntries.slice(0, 5)) {
    entryPoints.push(entry.path);
  }

  // Build natural language summary (deterministic, no AI)
  const summaryParts = [];
  
  if (applications.length > 0) {
    const appDescriptions = applications.map(app => {
      const parts = [];
      if (app.framework) parts.push(app.framework);
      parts.push(app.type);
      return `a ${parts.join(' ')}`;
    });
    summaryParts.push(`This project contains ${appDescriptions.join(' and ')}.`);
  }

  if (databases.length > 0) {
    const dbNames = databases.map(d => `${d.name}${d.orm ? ` (via ${d.orm})` : ''}`);
    summaryParts.push(`Data is stored in ${dbNames.join(' and ')}.`);
  }

  if (externalServices.length > 0) {
    const svcNames = externalServices.map(s => s.name);
    summaryParts.push(`External integrations include ${svcNames.join(', ')}.`);
  }

  if (infrastructure.length > 0) {
    const infraNames = infrastructure.map(i => i.name);
    summaryParts.push(`Infrastructure uses ${infraNames.join(', ')}.`);
  }

  const sourceFiles = filteredTree.filter(f => f.type === 'file' && f.category === 'source');

  return {
    techStack,
    summary: summaryParts.join(' ') || 'Architecture analysis complete.',
    applicationCount: applications.length,
    serviceCount: modules.filter(m => ['services', 'service'].includes(m.type)).length,
    apiCount: apis.length,
    databaseCount: databases.length,
    externalServiceCount: externalServices.length,
    dependencyCount: dependencies.length,
    languageCount: languages.length,
    fileCount: sourceFiles.length,
    entryPoints,
    technologies: [...technologies]
  };
}

/**
 * Tag APIs with inferred domain
 */
function tagApiDomains(apis) {
  return apis.map(api => ({
    ...api,
    domain: inferDomain(api.path, api.file)
  }));
}

// ── Utility ──
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

module.exports = {
  runAnalysis,
  filterAndClassifyTree,
  analyzeLanguages,
  analyzeDependenciesAndAPIs,
  detectDatabases,
  detectExternalServices,
  detectInfrastructure,
  buildRelationships,
  analyzeSecurity,
  detectFlows,
  detectDataModels,
  buildOverview
};
