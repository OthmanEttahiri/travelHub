const { User, Offer, Reservation, sequelize } = require('../models');
const { Op } = require('sequelize');

class AdminService {
  async getDashboardStats() {
    try {
      const totalUsers = await User.count({ where: { role: 'user' } });
      const totalCompanies = await User.count({ 
        where: { role: 'company_admin' } 
      });
      const totalOffers = await Offer.count();
      const totalReservations = await Reservation.count({
        where: { status: 'confirmed' }
      });

      const activeOffers = await Offer.count({
        where: {
          date: { [Op.gte]: new Date() }
        }
      });

      const revenueResult = await Reservation.sum('total_price', {
        where: { status: 'confirmed' }
      });
      const totalRevenue = revenueResult || 0;

      const companyTypeStats = await User.findAll({
        attributes: [
          'company_type',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        where: { role: 'company_admin' },
        group: ['company_type'],
        raw: true
      });

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const recentReservations = await Reservation.count({
        where: {
          status: 'confirmed',
          createdAt: { [Op.gte]: thirtyDaysAgo }
        }
      });

      const offersByType = await Offer.findAll({
        attributes: [
          'company_type',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['company_type'],
        raw: true
      });

      return {
        overview: {
          totalUsers,
          totalCompanies,
          totalOffers,
          activeOffers,
          totalReservations,
          recentReservations,
          totalRevenue
        },
        companyTypeDistribution: companyTypeStats,
        offersByType
      };
    } catch (error) {
      throw new Error('Failed to fetch dashboard statistics: ' + error.message);
    }
  }

  async getAllCompanies(page = 1, limit = 10, search = '') {
    try {
      const offset = (page - 1) * limit;
      const whereClause = {
        role: 'company_admin'
      };

      if (search) {
        whereClause[Op.or] = [
          { email: { [Op.iLike]: `%${search}%` } },
          { company: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows } = await User.findAndCountAll({
        where: whereClause,
        attributes: { exclude: ['password'] },
        order: [['createdAt', 'DESC']],
        limit,
        offset
      });

      const companiesWithCounts = await Promise.all(
        rows.map(async (company) => {
          const totalOffers = await Offer.count({
            where: { created_by: company.id }
          });

          const totalMembers = await User.count({
            where: { company_admin_id: company.id }
          });

          return {
            id: company.id,
            email: company.email,
            company: company.company,
            company_type: company.company_type,
            is_active: company.is_active,
            createdAt: company.createdAt,
            totalOffers,
            totalMembers
          };
        })
      );

      return {
        companies: companiesWithCounts,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit)
        }
      };
    } catch (error) {
      throw new Error('Failed to fetch companies: ' + error.message);
    }
  }

  async getCompanyDetails(companyId) {
    try {      
      const company = await User.findOne({
        where: {
          id: companyId,
          role: 'company_admin'
        },
        attributes: { exclude: ['password'] }
      });

      if (!company) {
        throw new Error('Company not found');
      }

      const offers = await Offer.findAll({
        where: { created_by: companyId }
      });

      const members = await User.findAll({
        where: { company_admin_id: companyId },
        attributes: { exclude: ['password'] }
      });

      let totalReservations = 0;
      let totalRevenue = 0;

      for (const offer of offers) {
        const reservations = await Reservation.findAll({
          where: { id_offer: offer.id }
        });

        totalReservations += reservations.length;
        reservations.forEach(reservation => {
          totalRevenue += parseFloat(reservation.total_price);
        });
      }

      return {
        company: {
          id: company.id,
          email: company.email,
          company: company.company,
          company_type: company.company_type,
          is_active: company.is_active,
          createdAt: company.createdAt
        },
        stats: {
          totalOffers: offers.length,
          totalMembers: members.length,
          totalReservations,
          totalRevenue
        },
        offers,
        members
      };
    } catch (error) {
      throw error;
    }
  }

  async getAllOffersAdmin(page = 1, limit = 20, filters = {}) {
    try {      
      const offset = (page - 1) * limit;
      const whereClause = {};

      if (filters.company_type) {
        whereClause.company_type = filters.company_type;
      }

      if (filters.search) {
        whereClause[Op.or] = [
          { depart: { [Op.iLike]: `%${filters.search}%` } },
          { arrive: { [Op.iLike]: `%${filters.search}%` } },
          { company: { [Op.iLike]: `%${filters.search}%` } }
        ];
      }

      if (filters.dateFrom) {
        whereClause.date = { [Op.gte]: new Date(filters.dateFrom) };
      }

      if (filters.dateTo) {
        if (whereClause.date) {
          whereClause.date[Op.lte] = new Date(filters.dateTo);
        } else {
          whereClause.date = { [Op.lte]: new Date(filters.dateTo) };
        }
      }

      const { count, rows } = await Offer.findAndCountAll({
        where: whereClause,
        order: [['createdAt', 'DESC']],
        limit,
        offset
      });

      const offersWithStats = await Promise.all(
        rows.map(async (offer) => {
          const reservations = await Reservation.findAll({
            where: { 
              id_offer: offer.id,
              status: { [Op.ne]: 'cancelled' }
            },
            attributes: ['id', 'number_places_reserved', 'total_price']
          });

          const bookedSeats = reservations.reduce(
            (sum, res) => sum + res.number_places_reserved, 
            0
          );
          
          const revenue = reservations.reduce(
            (sum, res) => sum + parseFloat(res.total_price), 
            0
          );

          const creator = await User.findByPk(offer.created_by, {
            attributes: ['id', 'email', 'company', 'company_type']
          });

          return {
            id: offer.id,
            departure: offer.depart,
            arrival: offer.arrive,
            date: offer.date,
            price: offer.price,
            total_seats: offer.number_places,
            available_seats: offer.disponible_places,
            bookedSeats,
            revenue,
            company_name: offer.company,
            company_type: offer.company_type,
            image: offer.image,
            description: offer.description,
            creator: creator ? {
              id: creator.id,
              email: creator.email,
              company: creator.company,
              company_type: creator.company_type
            } : null,
            totalReservations: reservations.length,
            createdAt: offer.createdAt
          };
        })
      );

      return {
        offers: offersWithStats,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit)
        }
      };
    } catch (error) {
      throw new Error('Failed to fetch offers: ' + error.message);
    }
  }

  async deleteCompany(companyId) {
    try {
      const company = await User.findOne({
        where: {
          id: companyId,
          role: 'company_admin'
        }
      });

      if (!company) {
        throw new Error('Company not found');
      }

      const offers = await Offer.findAll({
        where: { created_by: companyId }
      });

      for (const offer of offers) {
        await Reservation.destroy({
          where: { id_offer: offer.id }
        });
      }

      await Offer.destroy({
        where: { created_by: companyId }
      });

      await User.destroy({
        where: { company_admin_id: companyId }
      });

      await company.destroy();
      return true;
    } catch (error) {
      throw error;
    }
  }

  async toggleCompanyStatus(companyId) {
    try {      
      const company = await User.findOne({
        where: {
          id: companyId,
          role: 'company_admin'
        }
      });

      if (!company) {
        throw new Error('Company not found');
      }

      company.is_active = !company.is_active;
      await company.save();
      return company;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new AdminService();