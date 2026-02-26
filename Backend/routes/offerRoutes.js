const express = require('express');
const router = express.Router();

const offerController = require('../controllers/offerController');
const { authenticate } = require('../middleware/authMiddleware');
const rbac = require('../middleware/rbacMiddleware');
const upload = require('../middleware/uploadMiddleware');


router.post(
  '/offers',
  authenticate,
  rbac.checkPermission('offer_write'),
  rbac.checkCompanyOwnership(),
  upload.single('image'),
  offerController.createOffer
);

router.get(
  '/offers',
  offerController.getAllOffers
);


router.put(
  '/offers/:id',
  authenticate,
  rbac.checkPermission('offer_write'),
  rbac.checkCompanyOwnership(),
  upload.single('image'),
  offerController.updateOffer
);

router.delete(
  '/offers/:id',
  authenticate,
  rbac.checkPermission('offer_delete'),
  rbac.checkCompanyOwnership(),
  offerController.deleteOffer
);

module.exports = router;
