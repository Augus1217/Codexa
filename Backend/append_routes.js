const fs = require('fs');

// projectRoutes.js
let prContent = fs.readFileSync('src/routes/projectRoutes.js', 'utf8');
prContent = prContent.replace("const {", "const uploadFile = require('../middlewares/multerProfile');\nconst {");
prContent = prContent.replace("startGithubInstall", "startGithubInstall,\n  uploadProjectBanner,\n  fetchGithubBanner,\n  removeProjectBanner");
const prRoutes = `
// Banner endpoints
router.post('/:projectId/banner/upload', uploadFile.single('banner'), uploadProjectBanner);
router.post('/:projectId/banner/github', fetchGithubBanner);
router.delete('/:projectId/banner', removeProjectBanner);

module.exports = router;
`;
prContent = prContent.replace('module.exports = router;', prRoutes);
fs.writeFileSync('src/routes/projectRoutes.js', prContent);

// personalProjectRoutes.js
let pprContent = fs.readFileSync('src/routes/personalProjectRoutes.js', 'utf8');
pprContent = pprContent.replace("const {", "const uploadFile = require('../middlewares/multerProfile');\nconst {\n  uploadProjectBanner,\n  fetchGithubBanner,\n  removeProjectBanner\n} = require('../controllers/projectController');\n\nconst {");

const pprRoutes = `
// Banner endpoints
router.post('/:projectId/banner/upload', userAuth, uploadFile.single('banner'), uploadProjectBanner);
router.post('/:projectId/banner/github', userAuth, fetchGithubBanner);
router.delete('/:projectId/banner', userAuth, removeProjectBanner);

module.exports = router;
`;
pprContent = pprContent.replace('module.exports = router;', pprRoutes);
fs.writeFileSync('src/routes/personalProjectRoutes.js', pprContent);

