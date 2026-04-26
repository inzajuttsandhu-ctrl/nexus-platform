const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.createPaymentIntent = async (req, res) => {
  try {
    const { amount, currency = 'usd' } = req.body;
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata: { userId: req.user.id }
    });
    
    res.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createTransaction = async (req, res) => {
  try {
    const { amount, type, to } = req.body;
    
    const transaction = {
      from: req.user.id,
      to,
      amount,
      type,
      status: 'completed',
      createdAt: new Date()
    };
    
    res.json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
