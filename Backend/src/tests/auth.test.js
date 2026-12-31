const mongoose = require('mongoose');
const { resolveSubmission } = require('../controllers/evidenceSubmissionController');

describe('Authorization & IDOR Tests', () => {
    test('resolveSubmission rejects unauthorized roles', async () => {
        const req = {
            params: { issueId: new mongoose.Types.ObjectId(), submissionId: new mongoose.Types.ObjectId() },
            body: { status: 'VERIFIED', note: 'ok' },
            user: { _id: new mongoose.Types.ObjectId() } 
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const Issue = require('../models/issue');
        Issue.findById = jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue({ _id: req.params.issueId, projectId: new mongoose.Types.ObjectId() }) });

        const EvidenceSubmission = require('../models/evidenceSubmission');
        EvidenceSubmission.findById = jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue({ _id: req.params.submissionId, verificationResultId: new mongoose.Types.ObjectId() }) });

        const Project = require('../models/project');
        // Return a project where the user is NOT the owner and NOT a member/leader
        Project.findById = jest.fn().mockResolvedValue({ 
            _id: new mongoose.Types.ObjectId(), 
            owner: new mongoose.Types.ObjectId(), // Different owner
            members: [] 
        });

        await resolveSubmission(req, res);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ error: expect.stringContaining('Not authorized') }));
    });
});
