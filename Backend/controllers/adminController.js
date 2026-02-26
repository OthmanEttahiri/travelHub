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

exports.deleteCompany = async (req, res) => {
  try {
    const companyId = parseInt(req.params.id);

    if (isNaN(companyId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid company ID'
      });
    }

    await adminService.deleteCompany(companyId);

    res.status(200).json({
      success: true,
      message: 'Company deleted successfully'
    });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to delete company'
    });
  }
};

exports.toggleCompanyStatus = async (req, res) => {
  try {
    const companyId = parseInt(req.params.id);

    if (isNaN(companyId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid company ID'
      });
    }

    const company = await adminService.toggleCompanyStatus(companyId);

    res.status(200).json({
      success: true,
      message: `Company ${company.is_active ? 'activated' : 'deactivated'} successfully`,
      data: {
        id: company.id,
        is_active: company.is_active
      }
    });
  } catch (error) {
    console.error('Toggle company status error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to toggle company status'
    });
  }
};

exports.deleteOfferAdmin = async (req, res) => {
  try {
    const offerId = parseInt(req.params.id);

    if (isNaN(offerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid offer ID'
      });
    }

    const { Offer, Reservation } = require('../models');

    await Reservation.destroy({
      where: { offer_id: offerId }
    });

    const deleted = await Offer.destroy({
      where: { id: offerId }
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Offer deleted successfully'
    });
  } catch (error) {
    console.error('Delete offer admin error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to delete offer'
    });
  }
};