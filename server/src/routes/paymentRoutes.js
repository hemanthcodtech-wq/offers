import express from 'express';
import { sql, isDbConnected } from '../config/db.js';
import { pushNotification } from './notificationRoutes.js';

const router = express.Router();

// In-memory fallback stores when DB is not connected (e.g. unit tests)
let inMemoryQrSettings = {
  id: 'default',
  qrImageUrl: '',
  upiId: '',
  merchantName: 'Offers NOW',
  instructions: 'Scan the QR code with any UPI app (GPay, PhonePe, Paytm) and submit your 12-digit UTR number.',
  updatedAt: new Date().toISOString()
};

const inMemorySubmissions = [];

function mapSettingsRow(row) {
  if (!row) return inMemoryQrSettings;
  return {
    id: row.id || 'default',
    qrImageUrl: row.qr_image_url || '',
    upiId: row.upi_id || '',
    merchantName: row.merchant_name || 'Offers NOW',
    instructions: row.instructions || '',
    updatedAt: row.updated_at || new Date().toISOString()
  };
}

function mapSubmissionRow(row) {
  return {
    id: row.id,
    userId: row.user_id || null,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone || '',
    role: row.role || 'User',
    planType: row.plan_type,
    amount: Number(row.amount || 0),
    utrNumber: row.utr_number,
    status: row.status || 'Pending',
    adminNote: row.admin_note || '',
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at || null
  };
}

function computeSummary(submissions) {
  const approved = submissions.filter((s) => s.status === 'Approved');
  const pending = submissions.filter((s) => s.status === 'Pending');
  const rejected = submissions.filter((s) => s.status === 'Rejected');

  const isMerchantPlan = (s) =>
    s.role === 'Business' ||
    s.role === 'Area Franchise' ||
    String(s.planType || '').toLowerCase().includes('merchant') ||
    Number(s.amount) >= 499;

  const approvedCustomers = approved.filter((s) => !isMerchantPlan(s));
  const approvedMerchants = approved.filter((s) => isMerchantPlan(s));

  const sumAmount = (arr) => arr.reduce((acc, item) => acc + Number(item.amount || 0), 0);

  return {
    totalCollected: sumAmount(approved),
    approvedCount: approved.length,
    pendingCount: pending.length,
    rejectedCount: rejected.length,
    customerRevenue: sumAmount(approvedCustomers),
    customerCount: new Set(approvedCustomers.map((s) => s.customerEmail?.toLowerCase())).size,
    merchantRevenue: sumAmount(approvedMerchants),
    merchantCount: new Set(approvedMerchants.map((s) => s.customerEmail?.toLowerCase())).size
  };
}

/**
 * GET /api/payment/qr-settings
 * Public endpoint for checkout modal and Admin settings
 */
router.get('/qr-settings', async (req, res) => {
  try {
    if (isDbConnected()) {
      const rows = await sql`SELECT * FROM payment_settings WHERE id = 'default' LIMIT 1`;
      if (rows.length > 0) {
        return res.json({ success: true, data: mapSettingsRow(rows[0]) });
      }
    }
    return res.json({ success: true, data: inMemoryQrSettings });
  } catch (err) {
    console.error('Error fetching QR settings:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to load payment QR settings.' });
  }
});

/**
 * PUT /api/payment/qr-settings
 * Admin saves/updates QR code image URL, UPI ID, merchant name, instructions
 */
router.put('/qr-settings', async (req, res) => {
  try {
    const { qrImageUrl = '', upiId = '', merchantName = 'Offers NOW', instructions = '' } = req.body || {};

    if (!qrImageUrl.trim() && !upiId.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a QR Code image or enter a UPI ID.'
      });
    }

    const updated = {
      id: 'default',
      qrImageUrl: qrImageUrl.trim(),
      upiId: upiId.trim(),
      merchantName: (merchantName || 'Offers NOW').trim(),
      instructions:
        (instructions || '').trim() ||
        'Scan the QR code with any UPI app (GPay, PhonePe, Paytm) and submit your 12-digit UTR number.',
      updatedAt: new Date().toISOString()
    };

    if (isDbConnected()) {
      await sql`
        INSERT INTO payment_settings (id, qr_image_url, upi_id, merchant_name, instructions, updated_at)
        VALUES ('default', ${updated.qrImageUrl}, ${updated.upiId}, ${updated.merchantName}, ${updated.instructions}, NOW())
        ON CONFLICT (id) DO UPDATE SET
          qr_image_url = EXCLUDED.qr_image_url,
          upi_id = EXCLUDED.upi_id,
          merchant_name = EXCLUDED.merchant_name,
          instructions = EXCLUDED.instructions,
          updated_at = NOW()
      `;
    }

    inMemoryQrSettings = updated;
    return res.json({ success: true, message: 'Payment QR settings saved!', data: updated });
  } catch (err) {
    console.error('Error saving QR settings:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to save QR settings: ' + err.message });
  }
});

/**
 * POST /api/payment/submit-utr
 * Customer / Merchant submits UTR after scanning Admin QR
 */
router.post('/submit-utr', async (req, res) => {
  try {
    const {
      userId = null,
      customerName,
      customerEmail,
      customerPhone = '',
      role = 'User',
      planType = 'Merchant Growth Pass',
      amount = 499,
      utrNumber
    } = req.body || {};

    if (!customerEmail || !utrNumber) {
      return res.status(400).json({ success: false, message: 'Email and UTR / Transaction ID are required.' });
    }

    const cleanUtr = String(utrNumber).trim();
    if (cleanUtr.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid UTR / Transaction Reference ID (at least 6 characters).'
      });
    }

    const cleanEmail = String(customerEmail).trim().toLowerCase();
    const cleanName = (customerName || cleanEmail.split('@')[0] || 'Customer').trim();
    const numAmount = Number(amount) || 0;
    const subId = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    if (isDbConnected()) {
      const dupes = await sql`
        SELECT id FROM payment_submissions
        WHERE LOWER(utr_number) = ${cleanUtr.toLowerCase()} AND status != 'Rejected'
        LIMIT 1
      `;
      if (dupes.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'This UTR number has already been submitted. Please wait for Admin verification.'
        });
      }

      const inserted = await sql`
        INSERT INTO payment_submissions (
          id, user_id, customer_name, customer_email, customer_phone,
          role, plan_type, amount, utr_number, status, created_at
        ) VALUES (
          ${subId}, ${userId}, ${cleanName}, ${cleanEmail}, ${String(customerPhone || '').trim()},
          ${role}, ${planType}, ${numAmount}, ${cleanUtr}, 'Pending', NOW()
        )
        RETURNING *
      `;
      return res.status(201).json({
        success: true,
        message: 'Payment UTR submitted! Admin will verify and activate your pass shortly.',
        data: mapSubmissionRow(inserted[0])
      });
    }

    const duplicateMem = inMemorySubmissions.find(
      (s) => s.utrNumber.toLowerCase() === cleanUtr.toLowerCase() && s.status !== 'Rejected'
    );
    if (duplicateMem) {
      return res.status(409).json({
        success: false,
        message: 'This UTR number has already been submitted. Please wait for Admin verification.'
      });
    }

    const memItem = {
      id: subId,
      userId,
      customerName: cleanName,
      customerEmail: cleanEmail,
      customerPhone: String(customerPhone || '').trim(),
      role,
      planType,
      amount: numAmount,
      utrNumber: cleanUtr,
      status: 'Pending',
      adminNote: '',
      createdAt: new Date().toISOString(),
      reviewedAt: null
    };
    inMemorySubmissions.unshift(memItem);

    return res.status(201).json({
      success: true,
      message: 'Payment UTR submitted! Admin will verify and activate your pass shortly.',
      data: memItem
    });
  } catch (err) {
    console.error('Error submitting UTR:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to submit payment UTR: ' + err.message });
  }
});

/**
 * GET /api/payment/submissions
 * Admin list of all UTR payment submissions + 4-card summary metrics
 */
router.get('/submissions', async (req, res) => {
  try {
    let submissions = [];
    if (isDbConnected()) {
      const rows = await sql`SELECT * FROM payment_submissions ORDER BY created_at DESC LIMIT 200`;
      submissions = rows.map(mapSubmissionRow);
    } else {
      submissions = [...inMemorySubmissions];
    }

    return res.json({
      success: true,
      summary: computeSummary(submissions),
      data: submissions
    });
  } catch (err) {
    console.error('Error loading payment submissions:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to load payment submissions.' });
  }
});

/**
 * GET /api/payment/my-status?email=...
 * Lets a user check their latest payment approval status
 */
router.get('/my-status', async (req, res) => {
  try {
    const cleanEmail = String(req.query.email || '').trim().toLowerCase();
    if (!cleanEmail) {
      return res.json({ success: true, data: null });
    }

    if (isDbConnected()) {
      const rows = await sql`
        SELECT * FROM payment_submissions
        WHERE LOWER(customer_email) = ${cleanEmail}
        ORDER BY created_at DESC
        LIMIT 1
      `;
      return res.json({ success: true, data: rows[0] ? mapSubmissionRow(rows[0]) : null });
    }

    const found = inMemorySubmissions.find((s) => s.customerEmail.toLowerCase() === cleanEmail) || null;
    return res.json({ success: true, data: found });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/payment/submissions/:id/action
 * Admin approves or rejects a UTR payment submission and activates the user's pass
 */
router.post('/submissions/:id/action', async (req, res) => {
  try {
    const { id } = req.params;
    const { action, adminNote = '' } = req.body || {};
    if (action !== 'approve' && action !== 'reject') {
      return res.status(400).json({ success: false, message: 'Invalid action. Use approve or reject.' });
    }

    const nextStatus = action === 'approve' ? 'Approved' : 'Rejected';
    let submission = null;

    if (isDbConnected()) {
      const rows = await sql`
        UPDATE payment_submissions
        SET status = ${nextStatus}, admin_note = ${adminNote}, reviewed_at = NOW()
        WHERE id = ${id}
        RETURNING *
      `;
      if (rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Payment submission not found.' });
      }
      submission = mapSubmissionRow(rows[0]);

      if (action === 'approve') {
        const cleanEmail = submission.customerEmail.toLowerCase();
        const isMerchant =
          submission.role === 'Business' ||
          String(submission.planType || '').toLowerCase().includes('merchant') ||
          submission.amount >= 499;
        const nextPlan = isMerchant ? '₹499/mo Merchant Pass' : '₹9/mo VIP Pass';

        await sql`
          UPDATE users
          SET plan = ${nextPlan}, status = 'Active'
          WHERE LOWER(email) = ${cleanEmail}
        `;
        if (isMerchant) {
          await sql`
            UPDATE merchants
            SET plan = ${nextPlan}, status = 'Verified'
            WHERE LOWER(email) = ${cleanEmail}
          `;
        }

        const txnId = `TXN-${Date.now()}`;
        await sql`
          INSERT INTO transactions (id, title, type, amount, status, recipient, details, created_at)
          VALUES (
            ${txnId},
            ${`${submission.planType} (UTR: ${submission.utrNumber})`},
            ${isMerchant ? 'Merchant Subscription' : 'User Pass'},
            ${submission.amount},
            'Completed',
            ${submission.customerName},
            ${JSON.stringify({ utrNumber: submission.utrNumber, email: cleanEmail })}::jsonb,
            NOW()
          )
        `;
      }
    } else {
      const target = inMemorySubmissions.find((s) => s.id === id);
      if (!target) {
        return res.status(404).json({ success: false, message: 'Payment submission not found.' });
      }
      target.status = nextStatus;
      target.adminNote = adminNote;
      target.reviewedAt = new Date().toISOString();
      submission = target;
    }

    if (action === 'approve') {
      await pushNotification({
        title: `✅ Payment Approved: ${submission.planType}`,
        description: `UTR ${submission.utrNumber} (₹${submission.amount}) verified for ${submission.customerName}. Pass is now active!`,
        tag: 'Payment',
        icon: '✅',
        target_role: submission.role || 'All'
      }).catch(() => {});
    }

    return res.json({
      success: true,
      message:
        action === 'approve'
          ? `Payment approved! ${submission.customerName}'s pass is now active.`
          : 'Payment submission rejected.',
      data: submission
    });
  } catch (err) {
    console.error('Error processing payment action:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to update payment status: ' + err.message });
  }
});

// Legacy config endpoint kept safe so older clients don't crash
router.get('/config', (req, res) => {
  res.json({ mode: 'qr_utr', isLive: true });
});

export default router;
