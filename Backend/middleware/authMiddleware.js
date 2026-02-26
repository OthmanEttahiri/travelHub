const jwt = require('jsonwebtoken');
const { User } = require('../models');

exports.authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided. Authentication required.'
      });
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(
      token, 
      process.env.JWT_SECRET
    );

    const user = await User.findByPk(decoded.id);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists'
      });
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      company: user.company,
      company_type: user.company_type,
      company_admin_id: user.company_admin_id
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired. Please login again.'
      });
    }

    console.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication failed',
      error: error.message
    });
  }
};

// exports.authorize = (...allowedRoles) => {
//   return (req, res, next) => {
//     if (!req.user) {
//       return res.status(401).json({
//         success: false,
//         message: 'Authentication required'
//       });
//     }

//     if (!allowedRoles.includes(req.user.role)) {
//       return res.status(403).json({
//         success: false,
//         message: 'You do not have permission to perform this action'
//       });
//     }

//     next();
//   };
// };

// exports.isCompanyAdmin = (req, res, next) => {
//   if (req.user.role !== 'company_admin') {
//     return res.status(403).json({
//       success: false,
//       message: 'Only company admins can perform this action'
//     });
//   }
//   next();
// };

// exports.isSameCompany = async (req, res, next) => {
//   try {
//     const { userId } = req.params;
    
//     if (!userId) {
//       return res.status(400).json({
//         success: false,
//         message: 'User ID is required'
//       });
//     }

//     if (req.user.role === 'admin') {
//       return next();
//     }

//     const targetUser = await User.findByPk(userId);
    
//     if (!targetUser) {
//       return res.status(404).json({
//         success: false,
//         message: 'User not found'
//       });
//     }

//     if (req.user.role === 'company_admin') {
//       if (targetUser.id === req.user.id || targetUser.company_admin_id === req.user.id) {
//         return next();
//       }
//     } else if (req.user.role === 'company_member') {
//       if (targetUser.id === req.user.id) {
//         return next();
//       }
//     }

//     return res.status(403).json({
//       success: false,
//       message: 'You do not have permission to access this user'
//     });
//   } catch (error) {
//     console.error('Same company check error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Authorization check failed',
//       error: error.message
//     });
//   }
// };

// exports.optionalAuth = async (req, res, next) => {
//   try {
//     const authHeader = req.headers.authorization;
    
//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//       req.user = null;
//       return next();
//     }

//     const token = authHeader.split(' ')[1];
//     const decoded = jwt.verify(
//       token, 
//       process.env.JWT_SECRET
//     );

//     const user = await User.findByPk(decoded.id);
    
//     if (user) {
//       req.user = {
//         id: user.id,
//         email: user.email,
//         role: user.role,
//         company: user.company,
//         company_type: user.company_type,
//         company_admin_id: user.company_admin_id
//       };
//     } else {
//       req.user = null;
//     }

//     next();
//   } catch (error) {
//     req.user = null;
//     next();
//   }
// };