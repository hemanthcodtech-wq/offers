import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import { isDbConnected } from './config/db.js';
import { initDb } from './models/schema.js';
import authRoutes from './routes/authRoutes.js';
import offerRoutes from './routes/offerRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Database Tables on Startup
initDb();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/notifications', notificationRoutes);

// Health & Neon DB Status Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Offers NOW Hyperlocal Backend',
    database: isDbConnected() ? 'Neon Postgres (Connected)' : 'Fallback Mock-Store (Ready for NEON_DATABASE_URL)',
    endpoints: {
      auth: {
        sendOtp: 'POST /api/auth/send-otp',
        verifyOtpAndSignup: 'POST /api/auth/verify-otp-and-signup',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me'
      },
      offers: '/api/offers',
      adminMetrics: '/api/admin/metrics',
      adminMerchants: '/api/admin/merchants',
      adminFranchises: '/api/admin/franchises'
    },
    timestamp: new Date().toISOString()
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
