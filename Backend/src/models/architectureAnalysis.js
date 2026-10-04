const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ArchitectureAnalysisSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  repositoryId: { type: Schema.Types.ObjectId, ref: 'Repository', default: null },
  
  // Analysis tracking
  status: {
    type: String,
    enum: ['queued', 'running', 'completed', 'failed'],
    default: 'queued'
  },
  progress: {
    currentStep: { type: String, default: null },
    completedSteps: [{ type: String }],
    totalSteps: { type: Number, default: 11 },
    percentage: { type: Number, default: 0 }
  },
  error: { type: String, default: null },
  
  // Cache keys
  commitSha: { type: String, default: null },
  analyzedAt: { type: Date, default: null },
  analyzerVersion: { type: String, default: '2.0.0' },
  
  // Repository metadata
  repositoryMeta: {
    name: { type: String, default: null },
    owner: { type: String, default: null },
    fullName: { type: String, default: null },
    defaultBranch: { type: String, default: 'main' },
    url: { type: String, default: null },
    visibility: { type: String, default: null },
    description: { type: String, default: null },
    size: { type: Number, default: 0 },
    primaryLanguage: { type: String, default: null }
  },
  
  // Architecture JSON (the source of truth)
  architecture: {
    // ── Overview (computed summary) ──
    overview: {
      techStack: { type: String, default: null },        // e.g. "React + Express + MongoDB"
      summary: { type: String, default: null },           // Natural language summary
      applicationCount: { type: Number, default: 0 },
      serviceCount: { type: Number, default: 0 },
      apiCount: { type: Number, default: 0 },
      databaseCount: { type: Number, default: 0 },
      externalServiceCount: { type: Number, default: 0 },
      dependencyCount: { type: Number, default: 0 },
      languageCount: { type: Number, default: 0 },
      fileCount: { type: Number, default: 0 },
      entryPoints: [{ type: String }],                   // Recommended starting files
      technologies: [{ type: String }]                    // All detected tech names
    },

    // ── Applications / services detected ──
    applications: [{
      id: String,
      name: String,
      type: { type: String, enum: ['frontend', 'backend', 'worker', 'cli', 'library', 'monorepo_package', 'fullstack', 'unknown'] },
      path: String,
      framework: String,
      evidence: [String],
      confidence: { type: Number, default: 0.5 }
    }],
    
    // ── Language composition ──
    languages: [{
      name: String,
      bytes: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 },
      fileCount: { type: Number, default: 0 },
      color: String
    }],
    
    // ── File tree (trimmed, important paths only) ──
    files: [{
      path: String,
      type: { type: String, enum: ['file', 'dir'] },
      size: { type: Number, default: 0 },
      language: String,
      category: { type: String, enum: ['source', 'config', 'documentation', 'test', 'build', 'infrastructure', 'assets', 'dependency', 'other'] },
      isImportant: { type: Boolean, default: false },
      semanticRole: String,
      moduleId: String
    }],
    
    // ── Modules / directory classification ──
    modules: [{
      id: String,
      name: String,
      path: String,
      type: { type: String, enum: ['frontend', 'backend', 'shared', 'service', 'services', 'controller', 'controllers', 'route', 'routes', 'model', 'models', 'middleware', 'hook', 'hooks', 'component', 'components', 'util', 'utilities', 'config', 'test', 'tests', 'infrastructure', 'database', 'worker', 'workers', 'documentation', 'pages', 'api', 'realtime', 'other'] },
      purpose: String,
      fileCount: { type: Number, default: 0 },
      files: [String],
      evidence: [String]
    }],
    
    // ── Dependencies ──
    dependencies: [{
      name: String,
      version: String,
      type: { type: String, enum: ['runtime', 'development', 'peer', 'optional'] },
      application: String,
      category: String,
      description: String
    }],
    

    // ── Databases detected ──
    databases: [{
      id: String,
      name: String,
      type: { type: String, enum: ['postgresql', 'mongodb', 'mysql', 'sqlite', 'redis', 'dynamodb', 'firestore', 'other'] },
      orm: String,
      evidence: [String],
      confidence: { type: Number, default: 0.5 }
    }],
    
    // ── External services ──
    externalServices: [{
      id: String,
      name: String,
      category: { type: String, enum: ['cloud', 'payment', 'auth', 'email', 'storage', 'ai', 'analytics', 'monitoring', 'cdn', 'other'] },
      sdk: String,
      evidence: [String],
      confidence: { type: Number, default: 0.5 },
      usedBy: [String],      // which modules/services use it
      purpose: String         // inferred purpose
    }],
    
    // ── Infrastructure ──
    infrastructure: [{
      id: String,
      name: String,
      type: { type: String, enum: ['docker', 'docker_compose', 'kubernetes', 'terraform', 'nginx', 'github_actions', 'ci_cd', 'serverless', 'other'] },
      files: [String],
      evidence: [String]
    }],
    
    // ── Relationships between components ──
    relationships: [{
      source: String,
      target: String,
      type: { type: String, enum: ['http', 'import', 'database', 'cache', 'queue', 'file', 'sdk', 'config', 'calls', 'reads', 'writes', 'uses', 'event', 'depends_on', 'other'] },
      evidence: [String],
      confidence: { type: Number, default: 0.5 },
      label: String
    }],

    // ── Security architecture ──
    security: {
      authMechanism: { type: String, default: null },      // "JWT", "OAuth", "Session", etc.
      authLibraries: [String],                              // ["jsonwebtoken", "bcrypt", etc.]
      middlewareFiles: [String],                            // files containing auth middleware
      protectedRoutes: [{
        path: String,
        method: String,
        authType: String,
        file: String
      }],
      publicRoutes: [{
        path: String,
        method: String,
        file: String
      }],
      hasRBAC: { type: Boolean, default: false },
      hasOAuth: { type: Boolean, default: false },
      hasJWT: { type: Boolean, default: false },
      hasSessions: { type: Boolean, default: false },
      evidence: [String]
    },

    // ── Application flows ──
    flows: [{
      id: String,
      name: String,                   // e.g. "Login", "Create Project"
      category: String,               // e.g. "auth", "projects" (replaces domain)
      type: { type: String, enum: ['http', 'websocket', 'background_job', 'event', 'scheduled', 'frontend', 'other'], default: 'http' },
      http: {
        method: String,
        path: String,
        framework: String,
        authentication: String
      },
      status: { type: String, enum: ['complete', 'partial', 'unresolved'], default: 'partial' },
      steps: [{
        id: String,
        type: { type: String, enum: ['client', 'route', 'middleware', 'controller', 'service', 'database', 'external', 'response'] },
        name: String,
        file: String,
        detail: String,              // e.g. "POST /api/auth/login"
        lineStart: Number,
        lineEnd: Number,
        symbol: String,
        relationship: String,
        evidence: [String]
      }],
      evidence: [String],
      confidence: { type: Number, default: 0.5 }
    }],

    // ── Data models / schemas ──
    dataModels: [{
      id: String,
      name: String,
      file: String,
      database: String,             // which database this belongs to
      fields: [{
        name: String,
        type: { type: String },
        required: { type: Boolean, default: false },
        ref: String                  // foreign key / reference
      }],
      evidence: [String],
      confidence: { type: Number, default: 0.5 }
    }],

    // ── Diagnostics ──
    diagnostics: {
      apiAnalysis: mongoose.Schema.Types.Mixed,
      flowAnalysis: mongoose.Schema.Types.Mixed
    }
  }
}, { timestamps: true });

ArchitectureAnalysisSchema.index({ projectId: 1, status: 1 });
ArchitectureAnalysisSchema.index({ projectId: 1, commitSha: 1 });

module.exports = mongoose.model("ArchitectureAnalysis", ArchitectureAnalysisSchema);
