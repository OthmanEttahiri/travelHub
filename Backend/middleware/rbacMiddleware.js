const Permissions = require('../models/Permissions');


exports.checkPermission = (permission) => {
  return (req, res, next) => {
    try {
      const userRole = req.user ? req.user.role : 'guest';
      const permissions = new Permissions();
      const userPermissions = permissions.getPermissionsByRoleName(userRole);

      if (userPermissions.includes(permission)) {
        return next();
      } else {
        return res.status(403).json({ 
          success: false,
          message: 'Access denied. You do not have the required permission.',
          required_permission: permission,
          your_role: userRole
        });
      }
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({ 
        success: false,
        message: 'Error checking permissions',
        error: error.message 
      });
    }
  };
};


exports.checkAnyPermission = (permissionList) => {
  return (req, res, next) => {
    try {
      const userRole = req.user ? req.user.role : 'guest';
      const permissions = new Permissions();
      const userPermissions = permissions.getPermissionsByRoleName(userRole);

      const hasPermission = permissionList.some(permission => 
        userPermissions.includes(permission)
      );

      if (hasPermission) {
        return next();
      } else {
        return res.status(403).json({ 
          success: false,
          message: 'Access denied. You need at least one of the required permissions.',
          required_permissions: permissionList,
          your_role: userRole
        });
      }
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({ 
        success: false,
        message: 'Error checking permissions',
        error: error.message 
      });
    }
  };
};


exports.checkAllPermissions = (permissionList) => {
  return (req, res, next) => {
    try {
      const userRole = req.user ? req.user.role : 'guest';
      const permissions = new Permissions();
      const userPermissions = permissions.getPermissionsByRoleName(userRole);

      const hasAllPermissions = permissionList.every(permission => 
        userPermissions.includes(permission)
      );

      if (hasAllPermissions) {
        return next();
      } else {
        return res.status(403).json({ 
          success: false,
          message: 'Access denied. You need all of the required permissions.',
          required_permissions: permissionList,
          your_role: userRole
        });
      }
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({ 
        success: false,
        message: 'Error checking permissions',
        error: error.message 
      });
    }
  };
};


exports.checkRole = (allowedRoles) => {
  return (req, res, next) => {
    try {
      const userRole = req.user ? req.user.role : 'guest';
      const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

      if (roles.includes(userRole)) {
        return next();
      } else {
        return res.status(403).json({ 
          success: false,
          message: 'Access denied. Your role is not authorized.',
          required_roles: roles,
          your_role: userRole
        });
      }
    } catch (error) {
      console.error('Role check error:', error);
      return res.status(500).json({ 
        success: false,
        message: 'Error checking role',
        error: error.message 
      });
    }
  };
};

exports.checkOwnershipOrPermission = (userIdParam = 'id', permission = null) => {
  return (req, res, next) => {
    try {
      const requestedUserId = parseInt(req.params[userIdParam]);
      const currentUserId = req.user ? req.user.id : null;
      const userRole = req.user ? req.user.role : 'guest';

      if (currentUserId === requestedUserId) {
        return next();
      }

      if (permission) {
        const permissions = new Permissions();
        const userPermissions = permissions.getPermissionsByRoleName(userRole);
        
        if (userPermissions.includes(permission)) {
          return next();
        }
      }

      return res.status(403).json({ 
        success: false,
        message: 'Access denied. You can only access your own resources or need admin permission.'
      });
    } catch (error) {
      console.error('Ownership check error:', error);
      return res.status(500).json({ 
        success: false,
        message: 'Error checking ownership',
        error: error.message 
      });
    }
  };
};

exports.checkCompanyOwnership = () => {
  return async (req, res, next) => {
    try {
      const userRole = req.user ? req.user.role : 'guest';
      const userId = req.user ? req.user.id : null;

      if (userRole === 'admin') {
        return next();
      }

      if (userRole === 'company_admin' || userRole === 'company_member') {
        return next();
      }

      return res.status(403).json({ 
        success: false,
        message: 'Access denied. This resource belongs to a different company.'
      });
    } catch (error) {
      console.error('Company ownership check error:', error);
      return res.status(500).json({ 
        success: false,
        message: 'Error checking company ownership',
        error: error.message 
      });
    }
  };
};