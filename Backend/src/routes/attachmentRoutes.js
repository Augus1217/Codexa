const express = require('express');
const router = express.Router();
const { userAuth } = require('../middlewares/userAuth');
const uploadAttachment = require('../middlewares/multerAttachment');
const { uploadAttachmentFile, deleteAttachment } = require('../controllers/attachmentController');

router.post('/upload', userAuth, uploadAttachment.single('file'), uploadAttachmentFile);
router.delete('/:attachmentId', userAuth, deleteAttachment);

module.exports = router;
