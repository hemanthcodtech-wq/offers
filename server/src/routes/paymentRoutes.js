import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { sql, isDbConnected } from '../config/db.js';

const router = express.Router();

// Helper to get Razorpay instance
const getRazorpayInstance = () => {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret || key_id === 'rzp_test_placeholder') {
    return null;
  }

  return new Razorpay({ key_id, key_secret });
};

/**
 * GET /api/payment/config
 * Returns public Razorpay key ID to frontend
 */
router.get('/config', (req, res) => {
  res.json({
    keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
    isLive: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID !== 'rzp_test_placeholder')
  });
});

/**
 * POST /api/payment/create-order
 * Creates Razorpay order for ₹499 Merchant Pass or ₹9 VIP pass
 */
router.post('/create-order', async (req, res) => {
  try {
    const { amount = 499, currency = 'INR', planType = 'Merchant Growth Pass', userEmail } = req.body;

    const rzp = getRazorpayInstance();

    // If Razorpay keys aren't added yet, create a mock order response so flow does not crash
    if (!rzp) {
      console.warn('[RAZORPAY] Running in sandbox/test mode: keys pending in server/.env');
      const mockOrderId = `order_sim_${Date.now()}`;
      return res.json({
        success: true,
        isSimulated: true,
        orderId: mockOrderId,
        amount: amount * 100, // paise
        currency,
        keyId: 'rzp_test_placeholder',
        message: 'Running in Test/Simulation Mode. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env for live checkout.'
      });
    }

    const options = {
      amount: Math.round(amount * 100), // amount in lowest denomination (paise)
      currency,
      receipt: `rcpt_${Date.now().toString().slice(-8)}`,
      notes: {
        planType,
        userEmail: userEmail || 'unknown'
      }
    };

    const order = await rzp.orders.create(options);
    console.log('[RAZORPAY] Order created successfully:', order.id);

    res.json({
      success: true,
      isSimulated: false,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('[RAZORPAY] Order creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment order: ' + error.message
    });
  }
});

/**
 * POST /api/payment/verify-payment
 * Verifies Razorpay HMAC signature and activates merchant pass
 */
router.post('/verify-payment', async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userEmail,
      isSimulated = false
    } = req.body;

    // Simulated test verification if keys are not present
    if (isSimulated || !process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET === 'rzp_secret_placeholder') {
      console.log(`[RAZORPAY] Simulated payment verified for ${userEmail}`);
      
      // Update DB if user exists
      if (userEmail && isDbConnected()) {
        try {
          const cleanEmail = userEmail.trim().toLowerCase();
          await sql`UPDATE users SET plan = '₹499/mo Merchant Pass', status = 'Active' WHERE LOWER(email) = ${cleanEmail}`;
          await sql`UPDATE merchants SET plan = '₹499/mo Merchant Pass', status = 'Verified' WHERE LOWER(email) = ${cleanEmail}`;
        } catch (dbErr) {
          console.warn('Neon DB merchant update note:', dbErr.message);
        }
      }

      return res.json({
        success: true,
        message: 'Payment verified and Merchant Growth Pass activated!',
        paymentId: razorpay_payment_id || `pay_sim_${Date.now()}`
      });
    }

    // Live HMAC SHA256 Signature Verification
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      console.log(`[RAZORPAY] Payment verified successfully: ${razorpay_payment_id}`);

      // Update in Neon DB
      if (userEmail && isDbConnected()) {
        try {
          await sql`UPDATE users SET plan = '₹499/mo Merchant Pass', status = 'Active' WHERE LOWER(email) = ${userEmail.trim().toLowerCase()}`;
        } catch (dbErr) {
          console.warn('Neon DB merchant update note:', dbErr.message);
        }
      }

      return res.json({
        success: true,
        message: 'Razorpay payment verified successfully! Merchant pass is now active.',
        paymentId: razorpay_payment_id
      });
    } else {
      console.error('[RAZORPAY] Signature mismatch:', { expectedSignature, razorpay_signature });
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed. Please contact support.'
      });
    }
  } catch (error) {
    console.error('[RAZORPAY] Verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Payment verification failed: ' + error.message
    });
  }
});

export default router;
