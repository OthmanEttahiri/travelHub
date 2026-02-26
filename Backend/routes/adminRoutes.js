const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/authMiddleware');
const rbac = require('../middleware/rbacMiddleware');


router.get(
  '/dashboard/stats',
  authenticate,
  rbac.checkPermission('admin_dashboard_read'),
  adminController.getDashboardStats
);


router.get(
  '/companies',
  authenticate,
  rbac.checkPermission('company_read'),
  adminController.getAllCompanies
);

router.get(
  '/companies/:id',
  authenticate,
  rbac.checkPermission('company_read'),
  adminController.getCompanyDetails
);

router.delete(
  '/companies/:id',
  authenticate,
  rbac.checkPermission('company_delete'),
  adminController.deleteCompany
);

router.patch(
  '/companies/:id/toggle-status',
  authenticate,
  rbac.checkPermission('company_write'),
  adminController.toggleCompanyStatus
);

router.get(
  '/offers',
  authenticate,
  rbac.checkPermission('offer_manage_all'),
  adminController.getAllOffersAdmin
);

router.delete(
  '/offers/:id',
  authenticate,
  rbac.checkPermission('offer_delete'),
  adminController.deleteOfferAdmin
);

module.exports = router;