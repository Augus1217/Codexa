const mongoose = require('mongoose');
const DocumentationSuggestion = require('./src/models/documentationSuggestion');
require('dotenv').config({ path: './.env' });

mongoose.connect(process.env.DB_LINK).then(async () => {
    const suggestions = await DocumentationSuggestion.find();
    console.log("Suggestions:", suggestions.map(s => ({ path: s.path, status: s.status, projectId: s.projectId })));
    process.exit(0);
});
