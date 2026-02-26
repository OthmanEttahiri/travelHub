const authService = require('../services/authService');

exports.registerUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    const result = await authService.registerUser({ email, password });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        ...result.user,
        token: result.token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Server error during registration'
    });
  }
};

exports.registerCompany = async (req, res) => {
  try {
    const { company, company_type, email, password } = req.body;

    if (!company || !company_type || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Company name, company type, email, and password are required'
      });
    }

    if (!['bus', 'flight'].includes(company_type)) {
      return res.status(400).json({
        success: false,
        message: 'Company type must be either "bus" or "flight"'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    const result = await authService.registerCompany({
      company,
      company_type,
      email,
      password
    });

    res.status(201).json({
      success: true,
      message: 'Company registered successfully',
      data: {
        ...result.user,
        token: result.token
      }
    });
  } catch (error) {
    console.error('Company registration error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Server error during company registration'
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const result = await authService.login({ email, password });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        ...result.user,
        token: result.token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(401).json({
      success: false,
      message: error.message || 'Server error during login'
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await authService.getUserById(req.user.id);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(404).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long'
      });
    }

    await authService.changePassword(req.user.id, currentPassword, newPassword);

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const filters = {
      role: req.query.role,
      is_active: req.query.is_active
    };

    const users = await authService.getAllUsers(filters);

    res.status(200).json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await authService.getUserById(userId);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(404).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const updateData = req.body;

    const user = await authService.updateUser(userId, updateData);

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const currentUserId = req.user.id;
    const currentUserRole = req.user.role;
    
    if (userId !== currentUserId && currentUserRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own account unless you are an admin'
      });
    }
    
    if (userId === currentUserId && currentUserRole === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin accounts cannot be self-deleted. Please contact another administrator.'
      });
    }
    
    await authService.deleteUser(userId);

    res.status(200).json({
      success: true,
      message: userId === currentUserId 
        ? 'Your account has been successfully deleted' 
        : 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};