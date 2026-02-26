const jwt = require('jsonwebtoken');
const { User } = require('../models');

class AuthService {
  generateToken(user) {
    return jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        company: user.company,
        company_type: user.company_type,
        company_admin_id: user.company_admin_id,
        createdAt:user.createdAt
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  verifyToken(token) {
    try {
      return jwt.verify(
        token, 
        process.env.JWT_SECRET
      );
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  async registerUser(userData) {
    const { email, password } = userData;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const user = await User.create({
      email,
      password,
      role: 'user'
    });

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      token
    };
  }

  async registerCompany(companyData) {
    const { company, company_type, email, password } = companyData;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const existingCompany = await User.findOne({ 
      where: { 
        company,
        role: 'company_admin' 
      } 
    });
    if (existingCompany) {
      throw new Error('Company name is already registered');
    }

    const companyAdmin = await User.create({
      company,
      company_type,
      email,
      password,
      role: 'company_admin'
    });

    const token = this.generateToken(companyAdmin);

    return {
      user: {
        id: companyAdmin.id,
        company: companyAdmin.company,
        company_type: companyAdmin.company_type,
        email: companyAdmin.email,
        role: companyAdmin.role
      },
      token
    };
  }

  async login(credentials) {
    const { email, password } = credentials;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const token = this.generateToken(user);

    const userData = {
      id: user.id,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };

    if (user.role === 'company_admin' || user.role === 'company_member') {
      userData.company = user.company;
      userData.company_type = user.company_type;
    }

    if (user.role === 'company_member') {
      userData.company_admin_id = user.company_admin_id;
    }

    return {
      user: userData,
      token
    };
  }

  async getUserById(userId) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    return true;
  }

  async getAllUsers(filters = {}) {
    const whereClause = {};

    if (filters.role) {
      whereClause.role = filters.role;
    }

    const users = await User.findAll({
      where: whereClause,
      attributes: { exclude: ['password'] }
    });

    return users;
  }

  async updateUser(userId, updateData) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    delete updateData.password;

    await user.update(updateData);

    return {
      id: user.id,
      email: user.email,
      role: user.role
    };
  }

  async deleteUser(userId) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    if (user.role === 'company_admin') {
      await User.update(
        { is_active: false, company_admin_id: null },
        { where: { company_admin_id: userId } }
      );
    }
    
    await user.destroy();
    return true;
  }

}

module.exports = new AuthService();