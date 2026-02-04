const userRepository = require('../repositories/user.repository');
const onboardingRepository = require('../repositories/onboarding.repository');

const uploadDocument = async (userId, file, type) => {
    try {
        // Save file metadata to database
        const documentData = {
            userId: userId,
            type: type,
            filename: file.filename,
            originalName: file.originalname,
            path: file.path,
            uploadedAt: new Date()
        };

        const document = await onboardingRepository.saveDocument(documentData);

        // Check if user has both Aadhaar and PAN
        const existingDocuments = await onboardingRepository.findDocumentsByUserId(userId);
        const hasAadhaar = existingDocuments.some(doc => doc.type === 'AADHAAR');
        const hasPan = existingDocuments.some(doc => doc.type === 'PAN');

        // If both exist, update onboarding status to COMPLETED
        if (hasAadhaar && hasPan) {
            await userRepository.updateUserOnboardingStatus(userId, 'COMPLETED');
        }

        // Get updated user
        const user = await userRepository.findUserById(userId);

        return {
            document,
            user
        };
    } catch (err) {
        console.error("Error in uploadDocument service:", err);
        throw err;
    }
};

const getAllEmployeeDocuments = async () => {
    try {
        const documents = await onboardingRepository.getAllDocuments();

        // Group documents by userId (we'll fetch user details too)
        const userIds = [...new Set(documents.map(doc => doc.userId))];
        const result = await Promise.all(userIds.map(async (userId) => {
            const user = await userRepository.findUserById(userId);
            const userDocs = documents.filter(doc => doc.userId === userId);
            return {
                user: {
                    id: user?.id,
                    name: user?.name,
                    email: user?.email
                },
                documents: userDocs
            };
        }));

        return result;
    } catch (err) {
        console.error("Error in getAllEmployeeDocuments service:", err);
        throw err;
    }
};

const getEmployeeDocuments = async (userId) => {
    return await onboardingRepository.findDocumentsByUserId(userId);
};

module.exports = { uploadDocument, getAllEmployeeDocuments, getEmployeeDocuments };

