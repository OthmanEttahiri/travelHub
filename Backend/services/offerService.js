const { Offer } = require('../models');
const { Op } = require('sequelize');

class OfferService {
  async createOffer(offerData, companyAdmin) {
    const { departure, arrival, description, price, date, number_places, image } =
      offerData;

    if (
      !departure ||
      !arrival ||
      !description ||
      !price ||
      !date ||
      !number_places
    ) {
      throw new Error('Missing required fields');
    }

    const offer = await Offer.create({
      depart: departure,
      arrive: arrival,
      description,
      price: parseFloat(price),
      date,
      number_places: parseInt(number_places),
      disponible_places: parseInt(number_places),
      image: image || null,
      company: companyAdmin.company,
      company_type: companyAdmin.company_type,
      created_by: companyAdmin.id,
    });

    return offer;
  }

  async getAllOffers() {
    const offers = await Offer.findAll({
      where: {
        date: { [Op.gte]: new Date() },
      },
      order: [['createdAt', 'DESC']],
    });

    return offers;
  }


  async getCompanyOffers(company, createdBy) {
  const offers = await Offer.findAll({
    where: {
      company,
    },
    order: [['createdAt', 'DESC']],
  });

  return offers;
}

  async updateOffer(offerId, updateData, user) {
    const offer = await Offer.findOne({
      where: {
        id: offerId,
        company: user.company,
      },
    });

    if (!offer) {
      throw new Error('Offer not found or access denied');
    }

    if (user.role !== 'company_admin' && offer.created_by !== user.id) {
      throw new Error('You can only edit your own offers');
    }

    await offer.update(updateData);
    return offer;
  }

  async deleteOffer(offerId, user) {
    const offer = await Offer.findOne({
      where: {
        id: offerId,
        company: user.company,
      },
    });

    if (!offer) {
      throw new Error('Offer not found or access denied');
    }

    if (user.role !== 'company_admin' && offer.created_by !== user.id) {
      throw new Error('You can only delete your own offers');
    }

    await offer.destroy();
    return true;
  }

  async countOffersByCompany(company) {
    return Offer.count({ where: { company } });
  }
}

module.exports = new OfferService();
