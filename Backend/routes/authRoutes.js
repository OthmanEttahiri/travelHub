const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const rbac = require('../middleware/rbacMiddleware');

router.post('/register', 
  authController.registerUser
);

router.post('/register-company', 
  authController.registerCompany
);

router.post('/login', 
  authController.login
);

router.get('/profile', 
  authenticate, 
  authController.getProfile
);

router.put('/change-password', 
  authenticate, 
  authController.changePassword
);

router.get('/users', 
  authenticate, rbac.checkPermission('user_read'), 
  authController.getAllUsers
);

router.get(
  '/users/:id', 
  authenticate, 
  rbac.checkOwnershipOrPermission('id', 'user_read'),
  authController.getUserById
);

router.put(
  '/users/:id', 
  authenticate, 
  rbac.checkPermission('user_write'),
  authController.updateUser
);

router.delete(
  '/users/:id', 
  authenticate, 
  rbac.checkOwnershipOrPermission('id', 'user_delete'),
  authController.deleteUser
);


module.exports = router;