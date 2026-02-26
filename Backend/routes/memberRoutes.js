const express = require('express');
const router = express.Router();

const memberController = require('../controllers/memberController');
const { authenticate } = require('../middleware/authMiddleware');
const rbac = require('../middleware/rbacMiddleware');

router.post(
  '/members',
  authenticate,
  rbac.checkPermission('member_write'),
  memberController.addMember
);

router.get(
  '/members',
  authenticate,
  rbac.checkPermission('member_read'),
  memberController.getMembers
);

router.get(
  '/members/:id',
  authenticate,
  rbac.checkPermission('member_read'),
  memberController.getMemberById
);

router.put(
  '/members/:id',
  authenticate,
  rbac.checkPermission('member_write'),
  memberController.updateMember
);

router.delete(
  '/members/:id',
  authenticate,
  rbac.checkPermission('member_delete'),
  memberController.deleteMember
);

module.exports = router;
