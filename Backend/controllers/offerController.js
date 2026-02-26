const offerService = require('../services/offerService');

exports.createOffer = async (req, res) => {
  try {
    const { departure, arrival, description, price, date, number_places } = req.body;

    if (!departure || !arrival || !description || !price || !date || !number_places) {
      return res.status(400).json({
        success: false,
        message:
          'departure, arrival, description, price, date, and number_places are required'
      });
    }

    if (isNaN(price) || parseFloat(price) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a valid positive number'
      });
    }

    if (isNaN(number_places) || parseInt(number_places) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'number_places must be a valid positive number'
      });
    }

    const image = req.file ? req.file.filename : null;

    const offer = await offerService.createOffer(
      { ...req.body, image },
      req.user
    );

    res.status(201).json({
      success: true,
      message: 'Offer created successfully',
      data: offer
    });
  } catch (error) {
    console.error('Create offer error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Server error while creating offer'
    });
  }
};

exports.getAllOffers = async (req, res) => {
  try {
    const offers = await offerService.getAllOffers();

    res.status(200).json({
      success: true,
      data: offers
    });
  } catch (error) {
    console.error('Get all offers error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching offers'
    });
  }
};


exports.getCompanyOffers = async (req, res) => {
  try {
    const company = req.user.company;

    const offers = await offerService.getCompanyOffers(company);

    res.status(200).json({
      success: true,
      data: offers
    });
  } catch (error) {
    console.error('Get offers error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching offers'
    });
  }
};

exports.updateOffer = async (req, res) => {
  try {
    const offerId = parseInt(req.params.id);
    const updateData = { ...req.body };

    if (isNaN(offerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid offer ID'
      });
    }

    if (updateData.depart) updateData.depart = updateData.depart;
    if (updateData.arrive) updateData.arrive = updateData.arrive;
    
    if (req.file) {
      updateData.image = req.file.filename;
    }

    if (updateData.price) updateData.price = parseFloat(updateData.price);
    if (updateData.number_places) {
      updateData.number_places = parseInt(updateData.number_places);
      updateData.disponible_places = parseInt(updateData.number_places);
    }

    const updatedOffer = await offerService.updateOffer(
      offerId,
      updateData,
      req.user
    );

    res.status(200).json({
      success: true,
      message: 'Offer updated successfully',
      data: updatedOffer
    });
  } catch (error) {
    console.error('Update offer error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Server error while updating offer'
    });
  }
};


exports.deleteOffer = async (req, res) => {
  try {
    const offerId = parseInt(req.params.id);

    if (isNaN(offerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid offer ID'
      });
    }

    await offerService.deleteOffer(offerId, req.user);

    res.status(200).json({
      success: true,
      message: 'Offer deleted successfully'
    });
  } catch (error) {
    console.error('Delete offer error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Server error while deleting offer'
    });
  }
};
