const mongoose = require('mongoose');

const onboardingDocumentSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    type: { type: String, enum: ['AADHAAR', 'PAN'], required: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    path: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('OnboardingDocument', onboardingDocumentSchema);



