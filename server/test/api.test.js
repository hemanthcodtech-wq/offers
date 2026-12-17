import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';

// Force isolated in-memory mode for deterministic API tests without touching external DB
process.env.DATABASE_URL = '';
process.env.NEON_DATABASE_URL = '';
process.env.RAZORPAY_KEY_ID = 'rzp_test_placeholder';
process.env.RAZORPAY_KEY_SECRET = 'rzp_secret_placeholder';

const { default: authRoutes } = await import('../src/routes/authRoutes.js');
const { default: offerRoutes } = await import('../src/routes/offerRoutes.js');
const { default: adminRoutes } = await import('../src/routes/adminRoutes.js');
const { default: notificationRoutes } = await import('../src/routes/notificationRoutes.js');
const { default: paymentRoutes } = await import('../src/routes/paymentRoutes.js');

async function withApiServer(fn) {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/offers', offerRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/payment', paymentRoutes);

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('Auth: Admin login works with devithanyann@gmail.com and rejects wrong password or non-admin escalation', async () => {
  await withApiServer(async (baseUrl) => {
    const okRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'devithanyann@gmail.com', password: 'Devi@2000', role: 'Admin' })
    });
    assert.equal(okRes.status, 200);
    const okBody = await okRes.json();
    assert.equal(okBody.success, true);
    assert.equal(okBody.user.role, 'Admin');
    assert.ok(okBody.token);

    const badPassRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'devithanyann@gmail.com', password: 'wrong-password', role: 'Admin' })
    });
    assert.equal(badPassRes.status, 401);

    const escalateRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@offersnow.in', password: 'user123', role: 'Admin' })
    });
    assert.equal(escalateRes.status, 403);

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${okBody.token}` }
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.user.email, 'devithanyann@gmail.com');
  });
});

test('Auth: delete-account rejects unauthenticated email-only deletion', async () => {
  await withApiServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/auth/delete-account`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'devithanyann@gmail.com' })
    });
    assert.equal(res.status, 401);

    const badPassRes = await fetch(`${baseUrl}/api/auth/delete-account`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'devithanyann@gmail.com', password: 'wrong' })
    });
    assert.equal(badPassRes.status, 401);
  });
});

test('Offers: list, filter by category/search, create, and delete', async () => {
  await withApiServer(async (baseUrl) => {
    const createRes = await fetch(`${baseUrl}/api/offers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'QA Test Electronics Store',
        discount: '45%',
        description: 'Special QA test deal',
        category: 'Mobiles'
      })
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.success, true);
    const offerId = created.data.id;

    const searchRes = await fetch(`${baseUrl}/api/offers?category=Mobiles&search=QA%20Test`);
    assert.equal(searchRes.status, 200);
    const searchBody = await searchRes.json();
    assert.ok(searchBody.data.some((o) => o.id === offerId));

    const delRes = await fetch(`${baseUrl}/api/offers/${offerId}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);
    const afterDelRes = await fetch(`${baseUrl}/api/offers/${offerId}`);
    assert.equal(afterDelRes.status, 404);
  });
});

test('Admin, Notifications, and Payment routes respond properly', async () => {
  await withApiServer(async (baseUrl) => {
    const mchRes = await fetch(`${baseUrl}/api/admin/merchants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        businessName: 'QA Shop',
        owner: 'QA Owner',
        phone: '+91 90000 00000',
        city: 'Hyderabad',
        category: 'Mobiles'
      })
    });
    assert.equal(mchRes.status, 201);

    const notifRes = await fetch(`${baseUrl}/api/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'QA Alert', description: 'Testing notifications' })
    });
    assert.equal(notifRes.status, 201);
    const notifBody = await notifRes.json();

    const delNotifRes = await fetch(`${baseUrl}/api/notifications/${notifBody.data.id}`, {
      method: 'DELETE'
    });
    assert.equal(delNotifRes.status, 200);

    const qrSaveRes = await fetch(`${baseUrl}/api/payment/qr-settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        qrImageUrl: 'https://example.com/qr.png',
        upiId: 'offersnow@okaxis',
        merchantName: 'Offers NOW'
      })
    });
    assert.equal(qrSaveRes.status, 200);
    const qrSaveBody = await qrSaveRes.json();
    assert.equal(qrSaveBody.data.upiId, 'offersnow@okaxis');

    const utrRes = await fetch(`${baseUrl}/api/payment/submit-utr`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'QA Buyer',
        customerEmail: 'buyer@offersnow.in',
        customerPhone: '+91 98765 00001',
        role: 'Business',
        planType: '₹499/mo Merchant Growth Pass',
        amount: 499,
        utrNumber: 'UTR435128904512'
      })
    });
    assert.equal(utrRes.status, 201);
    const utrBody = await utrRes.json();
    assert.equal(utrBody.data.status, 'Pending');

    const approveRes = await fetch(`${baseUrl}/api/payment/submissions/${utrBody.data.id}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'approve' })
    });
    assert.equal(approveRes.status, 200);
    const approveBody = await approveRes.json();
    assert.equal(approveBody.data.status, 'Approved');

    const listRes = await fetch(`${baseUrl}/api/payment/submissions`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.summary.totalCollected, 499);
    assert.equal(listBody.summary.merchantCount, 1);
  });
});
