const cloudinary = require('cloudinary').v2;
const Document = require('../models/Document');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

exports.uploadDocument = async (req, res) => {
  try {
    const { title, meetingId } = req.body;
    const result = await cloudinary.uploader.upload(req.file.path);
    
    const document = await Document.create({
      title,
      fileUrl: result.secure_url,
      fileType: req.file.mimetype,
      uploadedBy: req.user.id,
      meetingId
    });
    
    res.status(201).json({ success: true, data: document });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMeetingDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ meetingId: req.params.meetingId })
      .populate('uploadedBy', 'name email')
      .populate('signatures.signer', 'name');
    res.json({ success: true, data: documents });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addSignature = async (req, res) => {
  try {
    const { signatureImage } = req.body;
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    
    document.signatures.push({
      signer: req.user.id,
      signatureImage
    });
    document.status = 'signed';
    await document.save();
    
    res.json({ success: true, data: document });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
