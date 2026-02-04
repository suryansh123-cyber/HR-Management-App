const OnboardingDocument = require('../models/onboarding-document.model');

const saveDocument = async (documentData) => {
    try {
        const { userId, type } = documentData;
        const document = await OnboardingDocument.findOneAndUpdate(
            { userId, type },
            documentData,
            { upsert: true, new: true }
        );
        return document;
    } catch (err) {
        console.error("Error saving/updating document:", err);
        throw err;
    }
};

const findDocumentsByUserId = async (userId) => {
    try {
        const documents = await OnboardingDocument.find({ userId });
        return documents;
    } catch (err) {
        console.error("Error finding documents:", err);
        throw err;
    }
};

const getAllDocuments = async () => {
    try {
        const documents = await OnboardingDocument.find({});
        return documents;
    } catch (err) {
        console.error("Error fetching all documents:", err);
        throw err;
    }
};

module.exports = { saveDocument, findDocumentsByUserId, getAllDocuments };



