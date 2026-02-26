const paypal = require('@paypal/checkout-server-sdk');

class PayPalService {
  constructor() {
    this.environment = process.env.NODE_ENV === 'production'
      ? new paypal.core.LiveEnvironment(
          process.env.PAYPAL_CLIENT_ID,
          process.env.PAYPAL_CLIENT_SECRET
        )
      : new paypal.core.SandboxEnvironment(
          process.env.PAYPAL_CLIENT_ID,
          process.env.PAYPAL_CLIENT_SECRET
        );
    
    this.client = new paypal.core.PayPalHttpClient(this.environment);
  }

  async createOrder(amount, currency = 'USD', description = 'Travel Reservation', reservationId) {
    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [{
        amount: {
          currency_code: currency,
          value: amount.toFixed(2)
        },
        description
      }],
      application_context: {
        return_url: `http://localhost:5000/payment-success.html?reservationId=${reservationId}`,
        cancel_url: `http://localhost:5000/payment-cancel.html?reservationId=${reservationId}`
      }
    });

    const response = await this.client.execute(request);
    return {
      orderId: response.result.id,
      status: response.result.status,
      links: response.result.links
    };
  }


  async captureOrder(orderId) {
    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});

    try {
      const response = await this.client.execute(request);
      return {
        orderId: response.result.id,
        status: response.result.status,
        paymentId: response.result.purchase_units[0].payments.captures[0].id,
        amount: response.result.purchase_units[0].payments.captures[0].amount
      };
    } catch (error) {
      console.error('PayPal capture order error:', error);
      throw new Error('Failed to capture PayPal payment');
    }
  }

  async refundPayment(captureId, amount, currency = 'USD') {
    const request = new paypal.payments.CapturesRefundRequest(captureId);
    request.requestBody({
      amount: {
        currency_code: currency,
        value: amount.toFixed(2)
      }
    });

    try {
      const response = await this.client.execute(request);
      return {
        refundId: response.result.id,
        status: response.result.status
      };
    } catch (error) {
      console.error('PayPal refund error:', error);
      throw new Error('Failed to refund PayPal payment');
    }
  }
}

module.exports = new PayPalService();