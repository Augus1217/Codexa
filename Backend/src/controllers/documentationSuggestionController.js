const DocumentationSuggestion = require('../models/documentationSuggestion');
const DocumentationNode = require('../models/documentationNode');
const DocumentationRevision = require('../models/documentationRevision');

exports.getSuggestions = async (req, res) => {
    try {
        const { projectId } = req.params;
        const suggestions = await DocumentationSuggestion.find({ 
            projectId, 
            status: { $in: ['pending'] } 
        }).sort({ createdAt: -1 });

        return res.json({ success: true, suggestions });
    } catch (error) {
        console.error('Failed to fetch documentation suggestions:', error);
        return res.status(500).json({ success: false, error: 'Internal server error' });
    }
};

exports.actionSuggestion = async (req, res) => {
    try {
        const { projectId, suggestionId } = req.params;
        const { action, targetNodeId } = req.body; // action: 'import', 'append', 'ignore'

        const suggestion = await DocumentationSuggestion.findOne({ _id: suggestionId, projectId });
        if (!suggestion) {
            return res.status(404).json({ success: false, error: 'Suggestion not found' });
        }

        if (action === 'ignore') {
            suggestion.status = 'ignored';
            await suggestion.save();
            return res.json({ success: true, message: 'Suggestion ignored' });
        }

        if (action === 'import') {
            const parts = suggestion.path.split('/');
            const fileName = parts.pop();
            let currentParentId = null;
            let currentPath = '';

            // Create folders recursively if they don't exist
            for (const folderName of parts) {
                const folderSlug = folderName.toLowerCase().replace(/\s+/g, '-');
                currentPath = currentPath ? `${currentPath}/${folderSlug}` : `/${folderSlug}`;
                let folder = await DocumentationNode.findOne({ projectId, type: 'folder', path: currentPath });
                if (!folder) {
                    folder = await DocumentationNode.create({
                        projectId,
                        parentId: currentParentId,
                        type: 'folder',
                        name: folderName,
                        slug: folderSlug,
                        path: currentPath,
                        createdBy: req.user._id,
                        updatedBy: req.user._id
                    });
                }
                currentParentId = folder._id;
            }

            const nameWithoutExt = fileName.replace(/\.md$/i, '');
            let baseSlug = nameWithoutExt.toLowerCase().replace(/\s+/g, '-');
            
            let finalName = nameWithoutExt;
            let finalSlug = baseSlug;
            let counter = 1;

            // Automatically resolve name collisions
            while (await DocumentationNode.exists({ projectId, parentId: currentParentId, name: finalName, deletedAt: null })) {
                finalName = `${nameWithoutExt} (${counter})`;
                finalSlug = `${baseSlug}-${counter}`;
                counter++;
            }

            const docPath = currentPath ? `${currentPath}/${finalSlug}` : `/${finalSlug}`;
            
            // Create a new documentation node
            const newNode = await DocumentationNode.create({
                projectId,
                parentId: currentParentId,
                type: 'document',
                name: finalName,
                slug: finalSlug,
                content: suggestion.content,
                path: docPath,
                createdBy: req.user._id,
                updatedBy: req.user._id,
                currentRevision: 1
            });

            // Create initial revision
            await DocumentationRevision.create({
                documentId: newNode._id,
                revisionNumber: 1,
                content: suggestion.content,
                createdBy: req.user._id,
                summary: `Imported from repository file: ${suggestion.path}`
            });

            suggestion.status = 'imported';
            await suggestion.save();
            return res.json({ success: true, node: newNode });
        }

        if (action === 'append' && targetNodeId) {
            const targetNode = await DocumentationNode.findOne({ _id: targetNodeId, projectId });
            if (!targetNode) {
                return res.status(404).json({ success: false, error: 'Target document not found' });
            }

            const newContent = targetNode.content + '\n\n' + suggestion.content;
            targetNode.content = newContent;
            targetNode.updatedBy = req.user._id;
            targetNode.currentRevision += 1;
            await targetNode.save();

            // Create revision
            await DocumentationRevision.create({
                documentId: targetNode._id,
                revisionNumber: targetNode.currentRevision,
                content: newContent,
                createdBy: req.user._id,
                summary: `Appended content from repository file: ${suggestion.path}`
            });

            suggestion.status = 'merged';
            await suggestion.save();
            return res.json({ success: true, node: targetNode });
        }

        return res.status(400).json({ success: false, error: 'Invalid action or missing parameters' });

    } catch (error) {
        console.error('Failed to action suggestion:', error);
        return res.status(500).json({ success: false, error: 'Internal server error' });
    }
};
