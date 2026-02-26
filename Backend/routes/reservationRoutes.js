const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { authenticate } = require('../middleware/authMiddleware');
const rbac = require('../middleware/rbacMiddleware');

router.post(
  '/',
  authenticate,
  rbac.checkPermission('reservation_write'),
  reservationController.createReservation
);

router.post(
  '/:reservationId/confirm',
  authenticate,
  rbac.checkPermission('reservation_write'),
  reservationController.confirmReservation
);

router.put(
  '/:reservationId',
  authenticate,
  rbac.checkPermission('reservation_manage_own'),
  reservationController.createReservation
);

router.put(
  '/:reservationId/cancel',
  authenticate,
  rbac.checkPermission('reservation_manage_own'),
  reservationController.cancelReservation
);

router.get(
  '/my-reservations',
  authenticate,
  rbac.checkPermission('see_my_reservations'),
  reservationController.getUserReservations
);

router.get(
  '/company-reservations',
  authenticate,
  rbac.checkPermission('reservation_manage_company'),
  reservationController.getCompanyReservations
);

router.get(
  '/all',
  authenticate,
  rbac.checkPermission('reservation_manage_all'),
  reservationController.getAllReservations
);

module.exports = router;