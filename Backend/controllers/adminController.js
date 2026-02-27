const adminService = require('../services/adminService');

exports.getDashboardStats = async (req, res) => {
  try {
    const stats = await adminService.getDashboardStats();
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch dashboard statistics'
    });
  }
};

exports.getAllCompanies = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const result = await adminService.getAllCompanies(page, limit, search);
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Get all companies error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch companies'
    });
  }
};

exports.getCompanyDetails = async (req, res) => {
  try {
    const companyId = parseInt(req.params.id);
    if (isNaN(companyId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid company ID'
      });
    }
    const companyDetails = await adminService.getCompanyDetails(companyId);
    res.status(200).json({
      success: true,
      data: companyDetails
    });
  } catch (error) {
    console.error('Get company details error:', error);
    res.status(404).json({
      success: false,
      message: error.message || 'Company not found'
    });
  }
};

exports.getAllOffersAdmin = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    
    const filters = {
      company_type: req.query.company_type,
      search: req.query.search,
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo
    };

    const result = await adminService.getAllOffersAdmin(page, limit, filters);

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Get all offers admin error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch offers'
    });
  }
};