const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect); // Ensure logged in
router.use(adminOnly); // Ensure user is 'admin'

router.get('/stats', adminController.getDashboardStats);
router.get('/advanced-stats', adminController.getStatsData); // New Endpoint
router.get('/activity', adminController.getRecentActivity);
router.get('/users', adminController.getAllUsers);
router.get('/requests', adminController.getAllRequests);
router.get('/services', adminController.getAllServices);

router.delete('/users/:id', adminController.deleteUser);
router.put('/users/:id/suspend', adminController.toggleSuspendUser);
router.delete('/services/:id', adminController.deleteService);
router.delete('/requests/:id', adminController.deleteRequest);
router.get('/reports', adminController.getReports);
router.put('/reports/:id', adminController.updateReport);
router.get('/weekly-kpi', adminController.getWeeklyKpi);

module.exports = router;
