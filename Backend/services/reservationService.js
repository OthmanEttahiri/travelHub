const { Reservation, Offer, User } = require('../models');
const sequelize = require('../config/database');

class ReservationService {
  async createOrUpdateReservation(reservationData, userId) {
    const transaction = await sequelize.transaction();

    try {
      const { offerId, numberOfSeats, luggageType, mealType, totalPrice } = reservationData;

      const offer = await Offer.findByPk(offerId, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      if (!offer) {
        await transaction.rollback();
        throw new Error('Offer not found');
      }

      const existingReservation = await Reservation.findOne({
        where: { id_offer: offerId, id_user: userId },
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      if (existingReservation?.status === 'confirmed') {
        const oldTotal = parseFloat(existingReservation.total_price);
        const newTotal = parseFloat(totalPrice);
        const delta    = newTotal - oldTotal;
        const seatDiff = numberOfSeats - existingReservation.number_places_reserved;

        if (seatDiff > 0 && offer.disponible_places < seatDiff) {
          await transaction.rollback();
          throw new Error(`Only ${offer.disponible_places} extra seats available.`);
        }

        await transaction.commit();

        if (delta > 0) {
          return {
            reservation: await this.getReservationById(existingReservation.id),
            amountToPay: delta,
            isUpdate: true
          };
        }

        await existingReservation.update({
          number_places_reserved: numberOfSeats,
          luggage_type: luggageType,
          meal_type: mealType,
          total_price: newTotal
        });

        if (seatDiff !== 0) {
          await offer.update({ disponible_places: offer.disponible_places - seatDiff });
        }

        return {
          reservation: await this.getReservationById(existingReservation.id),
          amountToPay: 0,
          refundAmount: delta < 0 ? Math.abs(delta) : 0
        };
      }

      if (existingReservation?.status === 'cancelled') {
        if (offer.disponible_places < numberOfSeats) {
          await transaction.rollback();
          throw new Error(`Only ${offer.disponible_places} seats available.`);
        }

        await existingReservation.update({
          number_places_reserved: numberOfSeats,
          luggage_type: luggageType,
          meal_type: mealType,
          total_price: totalPrice,
          status: 'pending',
          payment_id: null
        }, { transaction });

        await offer.update({
          disponible_places: offer.disponible_places - numberOfSeats
        }, { transaction });

        await transaction.commit();

        return {
          reservation: await this.getReservationById(existingReservation.id),
          amountToPay: parseFloat(totalPrice),
          isUpdate: false
        };
      }

      if (offer.disponible_places < numberOfSeats) {
        await transaction.rollback();
        throw new Error(`Only ${offer.disponible_places} seats available.`);
      }

      if (existingReservation?.status === 'pending') {
        await offer.update({
          disponible_places: offer.disponible_places + existingReservation.number_places_reserved
        }, { transaction });
        await existingReservation.destroy({ transaction });
      }

      const newReservation = await Reservation.create({
        id_offer: offerId,
        id_user: userId,
        number_places_reserved: numberOfSeats,
        luggage_type: luggageType,
        meal_type: mealType,
        total_price: totalPrice,
        status: 'pending'
      }, { transaction });

      await offer.update({
        disponible_places: offer.disponible_places - numberOfSeats
      }, { transaction });

      await transaction.commit();

      return {
        reservation: await this.getReservationById(newReservation.id),
        amountToPay: parseFloat(totalPrice),
        isUpdate: false
      };

    } catch (error) {
      if (!transaction.finished) await transaction.rollback();
      throw error;
    }
  }


  async confirmReservation(reservationId, paymentId, updateData = null) {
    const transaction = await sequelize.transaction();

    try {
      const reservation = await Reservation.findByPk(reservationId, { transaction });

      if (!reservation) {
        await transaction.rollback();
        throw new Error('Reservation not found');
      }

      if (updateData && reservation.status === 'confirmed') {
        await transaction.rollback();
        return await this.updateReservationAfterPayment(reservationId, updateData, paymentId);
      }

      if (reservation.status === 'pending') {
        await reservation.update({
          status: 'confirmed',
          payment_id: paymentId
        }, { transaction });
      }

      await transaction.commit();
      return await this.getReservationById(reservationId);

    } catch (error) {
      if (!transaction.finished) await transaction.rollback();
      throw error;
    }
  }


  async updateReservationAfterPayment(reservationId, updateData, paymentId) {
    const transaction = await sequelize.transaction();

    try {
      const reservation = await Reservation.findByPk(reservationId, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      if (!reservation) {
        await transaction.rollback();
        throw new Error('Reservation not found');
      }

      if (reservation.status !== 'confirmed') {
        await transaction.rollback();
        throw new Error('Can only update confirmed reservations');
      }

      const offer = await Offer.findByPk(reservation.id_offer, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      const oldSeats = reservation.number_places_reserved;
      const newSeats = updateData.numberOfSeats;
      const seatDiff = newSeats - oldSeats;

      if (seatDiff > 0 && offer.disponible_places < seatDiff) {
        await transaction.rollback();
        throw new Error(`Only ${offer.disponible_places} extra seats available.`);
      }

      await reservation.update({
        number_places_reserved: newSeats,
        luggage_type: updateData.luggageType,
        meal_type: updateData.mealType,
        total_price: updateData.totalPrice,
        payment_id: paymentId
      }, { transaction });

      if (seatDiff !== 0) {
        await offer.update({
          disponible_places: offer.disponible_places - seatDiff
        }, { transaction });
      }

      await transaction.commit();
      return await this.getReservationById(reservationId);

    } catch (error) {
      if (!transaction.finished) await transaction.rollback();
      throw error;
    }
  }


  async cancelReservation(reservationId, userId) {
    const transaction = await sequelize.transaction();

    try {
      const reservation = await Reservation.findByPk(reservationId, {
        include: [{ model: Offer, as: 'offer' }],
        transaction
      });

      if (!reservation) {
        await transaction.rollback();
        throw new Error('Reservation not found');
      }

      if (reservation.id_user !== userId) {
        await transaction.rollback();
        throw new Error('You can only cancel your own reservations');
      }

      if (reservation.status === 'cancelled') {
        await transaction.rollback();
        throw new Error('Reservation is already cancelled');
      }

      await reservation.update({ status: 'cancelled' }, { transaction });

      const offer = await Offer.findByPk(reservation.id_offer, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      await offer.update({
        disponible_places: offer.disponible_places + reservation.number_places_reserved
      }, { transaction });

      await transaction.commit();
      return await this.getReservationById(reservationId);

    } catch (error) {
      if (!transaction.finished) await transaction.rollback();
      throw error;
    }
  }


  async getReservationById(reservationId) {
    return await Reservation.findByPk(reservationId, {
      include: [
        {
          model: Offer,
          as: 'offer',
          attributes: ['id', 'depart', 'arrive', 'date', 'company', 'company_type', 'image']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email']
        }
      ]
    });
  }


  async getUserReservations(userId) {
    return await Reservation.findAll({
      where: { id_user: userId },
      include: [
        {
          model: Offer,
          as: 'offer',
          attributes: ['id', 'depart', 'arrive', 'date', 'company', 'company_type', 'image', 'price']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }


  async getCompanyReservations(companyName) {
    return await Reservation.findAll({
      include: [
        {
          model: Offer,
          as: 'offer',
          where: { company: companyName },
          attributes: ['id', 'depart', 'arrive', 'date', 'company', 'company_type']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }


  async getAllReservations() {
    return await Reservation.findAll({
      include: [
        {
          model: Offer,
          as: 'offer',
          attributes: ['id', 'depart', 'arrive', 'date', 'company', 'company_type', 'image', 'price']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'role']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }
}

module.exports = new ReservationService();