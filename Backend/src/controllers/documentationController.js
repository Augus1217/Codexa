const DocumentationNode = require('../models/documentationNode');
const DocumentationRevision = require('../models/documentationRevision');
const marked = require('marked');
const puppeteer = require('puppeteer');
const { Types } = require('mongoose');

// Generate a URL-friendly slug
function generateSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);
}

const buildPath = async (parentId) => {
    if (!parentId) return '';
    const parent = await DocumentationNode.findById(parentId);
    if (!parent) return '';
    const parentPath = parent.path ? `${parent.path}/` : '';
    return `${parentPath}${parent.slug}`;
};

exports.getNodes = async (req, res) => {
    try {
        const { projectId } = req.params;
        const nodes = await DocumentationNode.find({ projectId, deletedAt: null }).sort({ position: 1, createdAt: 1 });
        res.json({ nodes });
    } catch (err) {
        console.error("getNodes Error:", err);
        res.status(500).json({ error: "Failed to fetch documentation nodes" });
    }
};

exports.createFolder = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { name, parentId } = req.body;
        
        if (!name) return res.status(400).json({ error: "Folder name is required" });

        const slug = generateSlug(name);
        const path = await buildPath(parentId);

        const folder = new DocumentationNode({
            projectId,
            parentId: parentId || null,
            type: 'folder',
            name,
            slug,
            path,
            createdBy: req.user._id,
            updatedBy: req.user._id
        });

        await folder.save();
        res.status(201).json({ node: folder });
    } catch (err) {
        console.error("createFolder Error:", err);
        if (err.code === 11000) return res.status(400).json({ error: "A node with this name already exists in this folder" });
        res.status(500).json({ error: "Failed to create folder" });
    }
};

exports.createDocument = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { name, parentId, content } = req.body;

        if (!name) return res.status(400).json({ error: "Document name is required" });

        const slug = generateSlug(name);
        const path = await buildPath(parentId);

        const document = new DocumentationNode({
            projectId,
            parentId: parentId || null,
            type: 'document',
            name,
            slug,
            path,
            content: content || "",
            currentRevision: 1,
            createdBy: req.user._id,
            updatedBy: req.user._id
        });

        await document.save();

        const revision = new DocumentationRevision({
            documentId: document._id,
            revisionNumber: 1,
            content: content || "",
            summary: "Initial creation",
            createdBy: req.user._id
        });
        await revision.save();

        res.status(201).json({ node: document });
    } catch (err) {
        console.error("createDocument Error:", err);
        if (err.code === 11000) return res.status(400).json({ error: "A node with this name already exists in this folder" });
        res.status(500).json({ error: "Failed to create document" });
    }
};

exports.updateNode = async (req, res) => {
    try {
        const { projectId, id } = req.params;
        const { name, parentId, content, summary } = req.body;

        const node = await DocumentationNode.findOne({ _id: id, projectId, deletedAt: null });
        if (!node) return res.status(404).json({ error: "Node not found" });

        let isUpdated = false;

        if (name && name !== node.name) {
            node.name = name;
            node.slug = generateSlug(name);
            isUpdated = true;
        }

        if (parentId !== undefined && parentId !== (node.parentId ? node.parentId.toString() : null)) {
            node.parentId = parentId || null;
            node.path = await buildPath(parentId);
            isUpdated = true;
        }

        if (node.type === 'document' && content !== undefined && content !== node.content) {
            node.content = content;
            node.currentRevision += 1;
            isUpdated = true;

            const revision = new DocumentationRevision({
                documentId: node._id,
                revisionNumber: node.currentRevision,
                content: content,
                summary: summary || `Updated document content`,
                createdBy: req.user._id
            });
            await revision.save();
        }

        if (isUpdated) {
            node.updatedBy = req.user._id;
            await node.save();
        }

        res.json({ node });
    } catch (err) {
        console.error("updateNode Error:", err);
        if (err.code === 11000) return res.status(400).json({ error: "A node with this name already exists in this folder" });
        res.status(500).json({ error: "Failed to update node" });
    }
};

exports.deleteNode = async (req, res) => {
    try {
        const { projectId, id } = req.params;
        const node = await DocumentationNode.findOne({ _id: id, projectId, deletedAt: null });
        if (!node) return res.status(404).json({ error: "Node not found" });

        node.deletedAt = new Date();
        await node.save();

        // Also delete children (soft delete)
        await DocumentationNode.updateMany(
            { projectId, path: new RegExp(`^${node.path ? node.path + '/' : ''}${node.slug}`), deletedAt: null },
            { $set: { deletedAt: new Date() } }
        );

        res.json({ message: "Node deleted successfully" });
    } catch (err) {
        console.error("deleteNode Error:", err);
        res.status(500).json({ error: "Failed to delete node" });
    }
};

exports.getDocumentRevisions = async (req, res) => {
    try {
        const { id } = req.params;
        const revisions = await DocumentationRevision.find({ documentId: id }).sort({ revisionNumber: -1 }).populate('createdBy', 'firstName lastName avatarUrl');
        res.json({ revisions });
    } catch (err) {
        console.error("getDocumentRevisions Error:", err);
        res.status(500).json({ error: "Failed to fetch revisions" });
    }
};

exports.exportPdf = async (req, res) => {
    try {
        const { id } = req.params;
        const document = await DocumentationNode.findOne({ _id: id, type: 'document', deletedAt: null });
        if (!document) return res.status(404).json({ error: "Document not found" });

        const htmlContent = marked.parse(document.content);
        const htmlWrapper = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>${document.name}</title>
                <style>
                    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; padding: 20px; }
                    h1, h2, h3, h4, h5, h6 { margin-top: 1.5em; margin-bottom: 0.5em; color: #111; }
                    h1 { font-size: 2em; border-bottom: 1px solid #eaecef; padding-bottom: 0.3em; }
                    pre { background-color: #f6f8fa; padding: 16px; border-radius: 6px; overflow: auto; }
                    code { background-color: rgba(27,31,35,0.05); padding: 0.2em 0.4em; border-radius: 3px; font-family: SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace; }
                    pre code { background-color: transparent; padding: 0; }
                    table { border-collapse: collapse; width: 100%; margin-bottom: 1em; }
                    th, td { padding: 6px 13px; border: 1px solid #dfe2e5; }
                    th { background-color: #f6f8fa; font-weight: 600; }
                    blockquote { border-left: 4px solid #dfe2e5; margin: 0; padding-left: 1em; color: #6a737d; }
                    img { max-width: 100%; box-sizing: content-box; }
                </style>
            </head>
            <body>
                <h1>${document.name}</h1>
                ${htmlContent}
            </body>
            </html>
        `;

        const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
        const page = await browser.newPage();
        await page.setContent(htmlWrapper, { waitUntil: 'networkidle0' });
        const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' } });
        await browser.close();

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${document.name}.pdf"`,
            'Content-Length': pdfBuffer.length
        });
        res.send(pdfBuffer);
    } catch (err) {
        console.error("exportPdf Error:", err);
        res.status(500).json({ error: "Failed to export PDF" });
    }
};
