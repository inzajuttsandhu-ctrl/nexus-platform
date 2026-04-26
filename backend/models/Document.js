const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileType: { type: String, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  meetingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Meeting' },
  status: { type: String, enum: ['draft', 'pending', 'signed', 'archived'], default: 'draft' },
  signatures: [{
    signer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    signatureImage: { type: String },
    signedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Document', documentSchema);
