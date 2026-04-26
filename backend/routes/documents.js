const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const { uploadDocument, getMeetingDocuments, addSignature } = require('../controllers/documentController');
const { protect } = require('../middleware/auth');

router.post('/upload', protect, upload.single('file'), uploadDocument);
router.get('/meeting/:meetingId', protect, getMeetingDocuments);
router.put('/:id/sign', protect, addSignature);

module.exports = router;
