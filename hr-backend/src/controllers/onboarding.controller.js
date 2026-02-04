const onboardingService = require('../services/onboarding.service');

exports.uploadDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const userId = req.user.userId;
        const type = req.body.type; // AADHAAR or PAN

        if (!type || !['AADHAAR', 'PAN'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid document type. Must be AADHAAR or PAN.'
            });
        }

        const result = await onboardingService.uploadDocument(userId, req.file, type);

        res.json({
            success: true,
            data: {
                onboardingStatus: result.user.onboardingStatus
            }
        });
    } catch (error) {
        console.error("Upload error:", error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to upload document'
        });
    }
};

exports.getAllEmployeeDocuments = async (req, res) => {
    try {
        if (req.user.role !== 'OWNER') {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized access'
            });
        }

        const documents = await onboardingService.getAllEmployeeDocuments();
        res.json({
            success: true,
            data: documents
        });
    } catch (error) {
        console.error("Fetch all docs error:", error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch employee documents'
        });
    }
};

exports.getMyDocuments = async (req, res) => {
    try {
        const userId = req.user.userId;
        const documents = await onboardingService.getEmployeeDocuments(userId);
        res.json({
            success: true,
            data: documents
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch documents'
        });
    }
};



