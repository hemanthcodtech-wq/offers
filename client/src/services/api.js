const PROD_BACKEND_URL = 'https://offers-e2by.vercel.app/api';
const LOCAL_BACKEND_URL = 'http://localhost:5000/api';

// Automatically choose production backend URL when running on Vercel or in production
const API_BASE_URL = 
  import.meta.env.VITE_API_URL || 
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
    ? PROD_BACKEND_URL
    : LOCAL_BACKEND_URL);

export const api = {
  // Authentication & OTP
  sendOtp: async (email, fullName) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, fullName })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Network error sending OTP' };
    }
  },

  verifyOtpAndSignup: async (signupData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/verify-otp-and-signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Network error verifying OTP' };
    }
  },

  login: async (email, password, role) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Network error during login' };
    }
  },

  forgotPassword: async (email) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Network error during password reset request' };
    }
  },

  resetPassword: async (email, otp, newPassword) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Network error resetting password' };
    }
  },

  checkBusinessAccount: async (email) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/check-business?email=${encodeURIComponent(email)}`);
      return await res.json();
    } catch (err) {
      return { success: false, exists: false };
    }
  },

  switchToBusiness: async (businessData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/switch-to-business`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(businessData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Network error switching to Business' };
    }
  },

  getCurrentUser: async (token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  getMe: async () => {
    try {
      const token = localStorage.getItem('offers_now_token');
      const res = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // Offers
  getOffers: async (category = 'All', search = '', franchiseEmail = '') => {
    try {
      const url = new URL(`${API_BASE_URL}/offers`);
      if (category && category !== 'All') url.searchParams.append('category', category);
      if (search) url.searchParams.append('search', search);
      if (franchiseEmail) url.searchParams.append('franchiseEmail', franchiseEmail);
      const res = await fetch(url.toString());
      const data = await res.json();
      return data.data || [];
    } catch (err) {
      console.warn('API fetch failed, using local context data:', err.message);
      return null;
    }
  },

  getOfferById: async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/offers/${id}`);
      const data = await res.json();
      return data.data || null;
    } catch (err) {
      return null;
    }
  },

  postOffer: async (offerData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(offerData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  deleteOffer: async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/offers/${id}`, {
        method: 'DELETE'
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // Admin & Users
  getAdminUsers: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users`);
      const data = await res.json();
      return data.data || [];
    } catch (err) {
      return [];
    }
  },

  updateUserStatus: async (id, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  updateMerchantStatus: async (id, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/merchants/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  updateFranchiseStatus: async (id, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/franchises/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  updateFranchise: async (id, franchiseData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/franchises/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(franchiseData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  settleFranchisePayout: async (id, payoutData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/franchises/${id}/settle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payoutData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  getAdminMetrics: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/metrics`);
      const data = await res.json();
      return data.data || null;
    } catch (err) {
      return null;
    }
  },

  // Admin Finance & Payouts
  getAdminFinance: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/finance`);
      const data = await res.json();
      return data.data || null;
    } catch (err) {
      return null;
    }
  },

  releaseFranchisePayouts: async (payoutData = {}) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/finance/release-payouts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payoutData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // Admin & Merchants
  getMerchants: async (franchiseEmail = '') => {
    try {
      const url = new URL(`${API_BASE_URL}/admin/merchants`);
      if (franchiseEmail) url.searchParams.append('franchiseEmail', franchiseEmail);
      const res = await fetch(url.toString());
      const data = await res.json();
      return data.data || [];
    } catch (err) {
      return null;
    }
  },

  postMerchant: async (merchantData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/merchants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(merchantData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // Franchises
  getFranchises: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/franchises`);
      const data = await res.json();
      return data.data || [];
    } catch (err) {
      return null;
    }
  },

  postFranchise: async (franchiseData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/franchises`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(franchiseData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // QR & UTR Payments
  getPaymentQrSettings: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/payment/qr-settings`);
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Unable to load payment QR' };
    }
  },

  savePaymentQrSettings: async (settingsData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/payment/qr-settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Failed to save QR settings' };
    }
  },

  submitPaymentUtr: async (payload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/payment/submit-utr`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Failed to submit UTR' };
    }
  },

  getPaymentSubmissions: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/payment/submissions`);
      return await res.json();
    } catch (err) {
      return { success: false, data: [], summary: {} };
    }
  },

  getMyPaymentStatus: async (email) => {
    try {
      const res = await fetch(`${API_BASE_URL}/payment/my-status?email=${encodeURIComponent(email)}`);
      return await res.json();
    } catch (err) {
      return { success: false, data: null };
    }
  },

  actionPaymentSubmission: async (id, action, adminNote = '') => {
    try {
      const res = await fetch(`${API_BASE_URL}/payment/submissions/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, adminNote })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Failed to update payment status' };
    }
  },

  // Razorpay Payments (Legacy)
  getPaymentConfig: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/payment/config`);
      return await res.json();
    } catch (err) {
      return { keyId: 'rzp_test_placeholder', isLive: false };
    }
  },

  createPaymentOrder: async (amount, planType, userEmail) => {
    try {
      const res = await fetch(`${API_BASE_URL}/payment/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, planType, userEmail })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Error creating order' };
    }
  },

  verifyPayment: async (paymentPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/payment/verify-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentPayload)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Error verifying payment' };
    }
  },

  // Broadcast & In-App Notifications
  getNotifications: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications`);
      return await res.json();
    } catch (err) {
      return { success: false, data: [] };
    }
  },

  sendNotification: async (notifData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notifData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Error sending notification' };
    }
  },

  deleteNotification: async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/${id}`, {
        method: 'DELETE'
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // Track customer engagement dynamically (view, call, map, qr_claim)
  trackEngagement: async (offerId, type) => {
    try {
      const res = await fetch(`${API_BASE_URL}/offers/${offerId}/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // Admin Verification Queues (Franchises, Shops, Deals)
  getAdminRequests: async (type) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/requests/${type}`);
      return await res.json();
    } catch (err) {
      return { success: false, data: [] };
    }
  },

  submitAdminRequest: async (type, payload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, payload })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  actionAdminRequest: async (requestId, action) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/requests/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, action })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // Amazon S3 Image Upload
  uploadImage: async (imageData, folder = 'offers-now') => {
    try {
      const res = await fetch(`${API_BASE_URL}/upload/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageData, folder })
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message || 'Image upload failed' };
    }
  },

  deleteAccount: async ({ email, password } = {}) => {
    try {
      const token = localStorage.getItem('offers_now_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/auth/delete-account`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, ...data };
    } catch (err) {
      return { ok: false, success: false, message: err.message || 'Unable to delete account' };
    }
  }
};

export default api;
