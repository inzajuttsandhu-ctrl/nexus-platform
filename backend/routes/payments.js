const express = require('express');
const router = express.Router();
const { createPaymentIntent, createTransaction } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/create-payment-intent', protect, createPaymentIntent);
router.post('/transaction', protect, createTransaction);

module.exports = router;