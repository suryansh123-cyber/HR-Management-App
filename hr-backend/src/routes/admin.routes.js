const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/employees', adminController.getAllEmployees);
router.post('/employees/:id/toggle-favourite', adminController.toggleFavourite);
router.delete('/employees/:id', adminController.terminateEmployee);

module.exports = router;
