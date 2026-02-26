const reservationService = require('../services/reservationService');
const paypalService = require('../services/paypalService');

exports.createReservation = async (req, res) => {
  try {
    const {
      offerId,
      numberOfSeats,
      luggageType,
      mealType,
      totalPrice
    } = req.body;

    if (!offerId || !numberOfSeats || !totalPrice) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const result = await reservationService.createOrUpdateReservation(
      {
        offerId,
        numberOfSeats,
        luggageType: luggageType || 'free',
        mealType: mealType || 'none',
        totalPrice
      },
      req.user.id
    );

    const { reservation, amountToPay } = result;

    if (amountToPay <= 0) {
      return res.status(200).json({
        success: true,
        message: 'Reservation updated successfully',
        data: {
          reservation,
          amountToPay: 0,
          paypalOrderId: null,
          paypalApproveUrl: null
        }
      });
    }

    const paypalOrder = await paypalService.createOrder(
      amountToPay,
      'USD',
      amountToPay < reservation.total_price
        ? 'Additional payment for reservation update'
        : `Reservation for ${reservation.offer.depart} to ${reservation.offer.arrive}`,
      reservation.id
    );

    return res.status(200).json({
      success: true,
      message:
        amountToPay < reservation.total_price
          ? 'Additional payment required'
          : 'Reservation created successfully',
      data: {
        reservation,
        amountToPay,
        paypalOrderId: paypalOrder.orderId,
        paypalApproveUrl: paypalOrder.links.find(
          link => link.rel === 'approve'
        ).href
      }
    });

  } catch (error) {
    console.error('Create reservation error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create reservation'
    });
  }
};

exports.confirmReservation = async (req, res) => {
  try {
    const { reservationId } = req.params;
    const { 
      paypalOrderId, 
      numberOfSeats, 
      luggageType, 
      mealType, 
      totalPrice 
    } = req.body;

    if (!paypalOrderId) {
      return res.status(400).json({
        success: false,
        message: 'PayPal order ID is required'
      });
    }

    const payment = await paypalService.captureOrder(paypalOrderId);

    if (payment.status !== 'COMPLETED') {
      return res.status(400).json({
        success: false,
        message: 'Payment was not completed'
      });
    }

    let updateData = null;
    if (numberOfSeats !== undefined && 
        luggageType !== undefined && 
        mealType !== undefined && 
        totalPrice !== undefined) {
      
      updateData = {
        numberOfSeats: parseInt(numberOfSeats),
        luggageType: String(luggageType),
        mealType: String(mealType),
        totalPrice: parseFloat(totalPrice)
      };
      
    } else {
      console.log('Values received:', {
        numberOfSeats,
        luggageType,
        mealType,
        totalPrice
      });
    }

    const reservation = await reservationService.confirmReservation(
      reservationId,
      payment.paymentId,
      updateData
    );

    res.status(200).json({
      success: true,
      message: updateData 
        ? 'Reservation updated and payment confirmed successfully' 
        : 'Reservation confirmed successfully',
      data: reservation
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to confirm reservation'
    });
  }
};

exports.cancelReservation = async (req, res) => {
  try {
    const { reservationId } = req.params;

    const reservation = await reservationService.cancelReservation(
      reservationId,
      req.user.id
    );

    if (reservation.payment_id && reservation.status === 'cancelled') {
      try {
        await paypalService.refundPayment(
          reservation.payment_id,
          parseFloat(reservation.total_price)
        );
      } catch (refundError) {
        console.error('Refund error:', refundError);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Reservation cancelled successfully',
      data: reservation
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to cancel reservation'
    });
  }
};

exports.getAllReservations = async (req, res) => {
  try {
    const reservations = await reservationService.getAllReservations();

    res.status(200).json({
      success: true,
      data: reservations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reservations'
    });
  }
};

exports.getUserReservations = async (req, res) => {
  try {
    const reservations = await reservationService.getUserReservations(req.user.id);

    res.status(200).json({
      success: true,
      data: reservations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reservations'
    });
  }
};

exports.getCompanyReservations = async (req, res) => {
  try {
    const reservations = await reservationService.getCompanyReservations(
      req.user.company
    );

    res.status(200).json({
      success: true,
      data: reservations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch company reservations'
    });
  }
};