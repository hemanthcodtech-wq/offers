import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_USER, OFFERS_DATA } from '../data/mockData';
import api from '../services/api';
import { reverseGeocodeMapbox } from '../utils/mapbox';
import {
  INITIAL_CUSTOMERS,
  INITIAL_MERCHANTS,
  INITIAL_FRANCHISES,
  ADMIN_METRICS,
  INITIAL_SHOP_REQUESTS,
  INITIAL_FRANCHISE_REQUESTS,
  INITIAL_OFFER_REQUESTS
} from '../data/adminMockData';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('offers_now_user');
    return saved ? JSON.parse(saved) : INITIAL_USER;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('offers_now_auth') === 'true';
  });

  const [businessPaid, setBusinessPaid] = useState(() => {
    try {
      const savedUser = localStorage.getItem('offers_now_user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        if (u?.plan?.includes('499') || u?.plan?.includes('Merchant Pass') || u?.role === 'Admin') {
          return true;
        }
      }
    } catch (e) {}
    const saved = localStorage.getItem('offers_now_business_paid');
    return saved === 'true'; // Default is UNPAID (locked) until payment is completed
  });

  const [franchiseApproved, setFranchiseApproved] = useState(() => {
    try {
      const savedUser = localStorage.getItem('offers_now_user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        if (u.status === 'Active' || u.isApprovedFranchise || u.plan?.includes('Active')) {
          return true;
        }
      }
    } catch (e) {}
    const saved = localStorage.getItem('offers_now_franchise_approved');
    return saved === 'true';
  });

  // Verify and sync live approval state from server on load
  useEffect(() => {
    const verifyLiveStatus = async () => {
      try {
        // 1. First check if user token exists
        const token = localStorage.getItem('offers_now_token');
        if (token) {
          const res = await api.getMe();
          if (res && res.success && res.user) {
            setUser(res.user);
            localStorage.setItem('offers_now_user', JSON.stringify(res.user));
            if (res.user.plan?.includes('499') || res.user.plan?.includes('Merchant Pass') || res.user.role === 'Admin') {
              setBusinessPaid(true);
              localStorage.setItem('offers_now_business_paid', 'true');
            }
            if (res.user.role === 'Area Franchise' && (res.user.status === 'Active' || res.user.isApprovedFranchise)) {
              setFranchiseApproved(true);
              localStorage.setItem('offers_now_franchise_approved', 'true');
              return;
            }
          }
        }

        // 2. Also check if the current user email has an approved payment or franchise request in DB
        const savedUser = localStorage.getItem('offers_now_user');
        const currentUser = savedUser ? JSON.parse(savedUser) : user;
        if (currentUser?.email) {
          const payRes = await api.getMyPaymentStatus(currentUser.email);
          if (payRes?.success && payRes.data?.status === 'Approved') {
            const p = payRes.data;
            if (p.role === 'Business' || Number(p.amount) >= 499 || String(p.planType || '').toLowerCase().includes('merchant')) {
              setBusinessPaid(true);
              localStorage.setItem('offers_now_business_paid', 'true');
            }
          }

          if (currentUser.role === 'Area Franchise') {
            const approvedLocally = localStorage.getItem('offers_now_franchise_approved') === 'true';
            if (approvedLocally || currentUser.status === 'Active') {
              setFranchiseApproved(true);
            }
          }
        }
      } catch (e) {
        console.warn('Live status check note:', e.message);
      }
    };
    verifyLiveStatus();
  }, [isAuthenticated]);

  const approveFranchiseAccount = (franchiseId) => {
    setFranchiseApproved(true);
    localStorage.setItem('offers_now_franchise_approved', 'true');
    showToast('Franchise application approved! Portal unlocked 🚀', 'success');
  };

  const payBusinessPass = () => {
    setBusinessPaid(true);
    localStorage.setItem('offers_now_business_paid', 'true');
    setUser(prev => {
      const updated = {
        ...prev,
        plan: '₹499/mo Merchant Pass',
        planDesc: 'Store Boost Active (Paid)',
        status: 'Active',
        isPaidMerchant: true
      };
      try {
        localStorage.setItem('offers_now_user', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    showToast('Payment of ₹499 successful! Merchant Growth Pass Activated 🚀', 'success', 4000);
  };

  const [offers, setOffers] = useState(() => {
    try {
      const saved = localStorage.getItem('offers_now_live_offers');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Only return if it contains real database offers, not static hardcoded IDs
        if (Array.isArray(parsed) && parsed.length > 0) {
          const onlyReal = parsed.filter(o => o.id?.startsWith('merchant-offer-') || o.id?.startsWith('offer-'));
          if (onlyReal.length > 0) return onlyReal;
        }
      }
    } catch (e) {}
    return [];
  });

  // Fetch live offers directly from Neon DB backend on initial app load
  const fetchLiveOffers = async () => {
    try {
      const remoteOffers = await api.getOffers();
      if (Array.isArray(remoteOffers)) {
        setOffers(remoteOffers);
        localStorage.setItem('offers_now_live_offers', JSON.stringify(remoteOffers));
      }
    } catch (err) {
      console.warn('Neon DB offers load note:', err.message);
    }
  };

  useEffect(() => {
    fetchLiveOffers();
  }, []);

  const trackEngagement = async (offerId, type) => {
    if (!offerId) return;
    // Optimistic local update
    setOffers((prev) =>
      prev.map((o) => {
        if (o.id === offerId) {
          return {
            ...o,
            viewsCount: type === 'view' ? (o.viewsCount || 0) + 1 : (o.viewsCount || 0),
            callsCount: type === 'call' ? (o.callsCount || 0) + 1 : (o.callsCount || 0),
            mapsCount: type === 'map' ? (o.mapsCount || 0) + 1 : (o.mapsCount || 0),
            qrClaimsCount: type === 'qr_claim' ? (o.qrClaimsCount || 0) + 1 : (o.qrClaimsCount || 0)
          };
        }
        return o;
      })
    );
    try {
      await api.trackEngagement(offerId, type);
    } catch (e) {}
  };

  useEffect(() => {
    try {
      localStorage.setItem('offers_now_live_offers', JSON.stringify(offers));
    } catch (e) {}
  }, [offers]);
  // Broadcast & In-App Notifications State
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('offers_now_notifications');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const fetchLiveNotifications = async () => {
    try {
      const res = await api.getNotifications();
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        setNotifications(res.data);
        localStorage.setItem('offers_now_notifications', JSON.stringify(res.data));
      }
    } catch (err) {
      console.warn('Notifications fetch note:', err.message);
    }
  };

  useEffect(() => {
    fetchLiveNotifications();
    const interval = setInterval(fetchLiveNotifications, 15000); // Polling every 15s for live broadcasts
    return () => clearInterval(interval);
  }, []);

  const broadcastNotification = async (notifData) => {
    try {
      const res = await api.sendNotification(notifData);
      if (res && res.success && res.data) {
        setNotifications(prev => [res.data, ...prev]);
        showToast('Notification broadcasted to all users! 📢', 'success');
        return true;
      }
    } catch (err) {
      console.error('Broadcast err:', err);
    }
    // Fallback local addition
    const localNotif = {
      id: `notif-${Date.now()}`,
      created_at: new Date().toISOString(),
      unread: true,
      ...notifData
    };
    setNotifications(prev => [localNotif, ...prev]);
    showToast('Notification broadcasted! 📢', 'success');
    return true;
  };

  const deleteNotificationItem = async (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    try {
      await api.deleteNotification(id);
    } catch (e) {}
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };
  const [selectedCity, setSelectedCity] = useState('Hyderabad');
  const [userCoords, setUserCoords] = useState(null); // { lat, lng } when GPS detected
  const [searchQuery, setSearchQuery] = useState('');

  const detectUserLocation = (showFeedback = false) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserCoords({ lat, lng });

        try {
          const placeName = await reverseGeocodeMapbox(lat, lng);
          if (placeName) {
            const knownCities = ['Hyderabad', 'Bengaluru', 'Bangalore', 'Mumbai', 'Delhi', 'Chennai'];
            const matched = knownCities.find((c) => placeName.toLowerCase().includes(c.toLowerCase()));
            if (matched) {
              setSelectedCity(matched === 'Bangalore' ? 'Bengaluru' : matched === 'Delhi' ? 'Delhi NCR' : matched);
            } else {
              // Use the locality/city segment from Mapbox place_name
              const parts = placeName.split(',').map((s) => s.trim());
              if (parts.length >= 2) {
                setSelectedCity(parts[1]);
              }
            }
          }
        } catch {}

        if (showFeedback) {
          showToast('📍 Location detected! Showing nearby offers.', 'success');
        }
      },
      () => {
        if (showFeedback) {
          showToast('Location permission denied. Using selected city.', 'info');
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    detectUserLocation(false);
  }, []);
  const [savedOfferIds, setSavedOfferIds] = useState(() => {
    try {
      const saved = localStorage.getItem('offers_now_saved_ids');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  // Keep localStorage continuously synced whenever savedOfferIds changes
  useEffect(() => {
    try {
      localStorage.setItem('offers_now_saved_ids', JSON.stringify(savedOfferIds));
    } catch (e) {}
  }, [savedOfferIds]);
  const [deviceFrame, setDeviceFrame] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success', duration = 3500) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Admin Central State Controls (Fetched live from Neon DB)
  const [customers, setCustomers] = useState([]);
  const [merchants, setMerchants] = useState([]);
  const [franchises, setFranchises] = useState([]);
  const [adminMetrics, setAdminMetrics] = useState({
    totalRevenue: '₹0',
    monthlyGrowth: '+0%',
    activeStores: 0,
    activeFranchises: 0,
    totalConsumers: 0,
    totalOffers: 0
  });
  const [adminFinance, setAdminFinance] = useState(null);

  const fetchLiveAdminData = async () => {
    try {
      const [usersData, merchantsData, franchisesData, metricsData, financeData] = await Promise.all([
        api.getAdminUsers(),
        api.getMerchants(),
        api.getFranchises(),
        api.getAdminMetrics(),
        api.getAdminFinance()
      ]);
      if (Array.isArray(usersData)) {
        // Map database columns to app expectations and filter strictly to consumers/users
        const mappedUsers = usersData
          .filter(u => !u.role || u.role === 'User' || u.role === 'Customer')
          .map(u => ({
            id: u.id,
            name: u.name,
            email: u.email,
            phone: u.phone,
            role: u.role || 'User',
            status: u.status || 'Active',
            plan: u.plan || 'Free Plan',
            joined: u.created_at ? new Date(u.created_at).toLocaleDateString() : 'Recent',
            totalClaims: 0
          }));
        setCustomers(mappedUsers);
      }
      if (Array.isArray(merchantsData)) {
        const mappedMerchants = merchantsData.map(m => ({
          id: m.id,
          businessName: m.businessName || m.business_name,
          owner: m.owner,
          phone: m.phone,
          email: m.email,
          city: m.city || 'Hyderabad',
          category: m.category || 'Retail',
          plan: m.plan || '₹499/mo Merchant Pass',
          status: m.status || 'Verified',
          activeOffersCount: 1,
          totalViews: m.totalViews || '0',
          callsReceived: m.callsReceived || 0
        }));
        setMerchants(mappedMerchants);
      }
      if (Array.isArray(franchisesData)) {
        const mappedFranchises = franchisesData.map(f => ({
          id: f.id,
          zone: f.zone,
          city: f.city,
          operatorName: f.operatorName || f.operator_name,
          phone: f.phone,
          email: f.email,
          status: f.status || 'Active',
          registeredStores: f.registeredStores || f.registered_stores || 0,
          onboardedStoresList: f.onboardedStoresList || [],
          monthlyEarnings: f.monthlyEarnings || f.monthly_earnings || '₹0 / Mo',
          settledAmount: f.settledAmount || 0,
          pendingPayout: f.pendingPayout || 0,
          commissionCut: '30%',
          payoutStatus: f.payoutStatus || 'Ready',
          aadhaar: f.aadhaar,
          pan: f.pan,
          bankAccount: f.bankAccount || f.bank_account,
          ifsc: f.ifsc,
          bankName: f.bankName || f.bank_name
        }));
        setFranchises(mappedFranchises);
      }
      if (metricsData) {
        setAdminMetrics(metricsData);
      }
      if (financeData) {
        setAdminFinance(financeData);
      }
    } catch (err) {
      console.warn('Live Admin Data sync note:', err.message);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'Admin') {
      fetchLiveAdminData();
    }
  }, [isAuthenticated, user]);

  // Approval Queues for Admin (Loaded from persistent storage & Neon DB)
  const [shopRequests, setShopRequests] = useState(() => {
    try {
      const saved = localStorage.getItem('offers_now_shop_requests');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_SHOP_REQUESTS;
  });

  const [franchiseRequests, setFranchiseRequests] = useState(() => {
    try {
      const saved = localStorage.getItem('offers_now_franchise_requests');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_FRANCHISE_REQUESTS;
  });

  const [offerRequests, setOfferRequests] = useState(() => {
    try {
      const saved = localStorage.getItem('offers_now_offer_requests');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_OFFER_REQUESTS;
  });

  // Fetch live requests from Neon DB
  const fetchLiveAdminRequests = async () => {
    try {
      const frcRes = await api.getAdminRequests('franchise');
      if (frcRes && frcRes.success && Array.isArray(frcRes.data) && frcRes.data.length > 0) {
        setFranchiseRequests(frcRes.data);
        localStorage.setItem('offers_now_franchise_requests', JSON.stringify(frcRes.data));
      }
      const shopRes = await api.getAdminRequests('shop');
      if (shopRes && shopRes.success && Array.isArray(shopRes.data) && shopRes.data.length > 0) {
        setShopRequests(shopRes.data);
        localStorage.setItem('offers_now_shop_requests', JSON.stringify(shopRes.data));
      }
    } catch (err) {
      console.warn('Admin requests fetch note:', err.message);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'Admin') {
      fetchLiveAdminRequests();
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    try {
      localStorage.setItem('offers_now_franchise_requests', JSON.stringify(franchiseRequests));
    } catch (e) {}
  }, [franchiseRequests]);

  useEffect(() => {
    try {
      localStorage.setItem('offers_now_shop_requests', JSON.stringify(shopRequests));
    } catch (e) {}
  }, [shopRequests]);

  useEffect(() => {
    localStorage.setItem('offers_now_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('offers_now_auth', isAuthenticated ? 'true' : 'false');
  }, [isAuthenticated]);

  const toggleSaveOffer = (id) => {
    if (!id) return;
    setSavedOfferIds((prev) => {
      const alreadySaved = prev.includes(id);
      const next = alreadySaved ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('offers_now_saved_ids', JSON.stringify(next));
      } catch (e) {}
      showToast(alreadySaved ? 'Removed from saved deals' : 'Saved to wishlist! 🎟️', 'success');
      return next;
    });
  };

  const loginAsRole = (role) => {
    const updatedUser = {
      ...user,
      role: role,
      name: role === 'Admin'
        ? 'Super Admin (System Head)'
        : role === 'Business'
        ? 'Suresh Verma'
        : role === 'Area Franchise'
        ? 'K. R. Mohan (Franchise Head)'
        : 'Ramesh Kumar',
      email: role === 'Admin'
        ? 'admin@offersnow.in'
        : role === 'Business'
        ? 'suresh@business.offersnow.in'
        : role === 'Area Franchise'
        ? 'franchise.hyd@offersnow.in'
        : 'user@offersnow.in'
    };
    setUser(updatedUser);
    setIsAuthenticated(true);
    localStorage.setItem('offers_now_auth', 'true');
    localStorage.setItem('offers_now_user', JSON.stringify(updatedUser));
  };

  const loginWithCredentials = (email, password, role = 'User', serverUserData = null) => {
    const isBiz = role === 'Business';
    const isFranchise = role === 'Area Franchise';
    const isPaid = isBiz ? (serverUserData?.plan?.includes('499') || localStorage.getItem('offers_now_business_paid') === 'true') : true;
    const isApprovedFranchise = isFranchise ? (
      serverUserData?.status === 'Active' ||
      serverUserData?.isApprovedFranchise ||
      serverUserData?.plan?.includes('Active') ||
      localStorage.getItem('offers_now_franchise_approved') === 'true'
    ) : false;

    if (isApprovedFranchise) {
      setFranchiseApproved(true);
      localStorage.setItem('offers_now_franchise_approved', 'true');
    }
    
    const updatedUser = {
      name: serverUserData?.name || (role === 'Admin' ? 'Super Admin' : email.split('@')[0] || 'Offers User'),
      email: serverUserData?.email || email,
      phone: serverUserData?.phone || '+91 98765 00112',
      plan: serverUserData?.plan || (role === 'Admin' ? 'Master Admin Key' : isBiz ? (isPaid ? '₹499/mo Merchant Pass' : 'Unpaid Merchant') : isFranchise ? (isApprovedFranchise ? 'Franchise Head (Active)' : 'Pending Franchise Approval') : '₹9 Plan Active'),
      planDesc: serverUserData?.planDesc || (isBiz ? (isPaid ? 'Store Boost Active' : 'Payment Pending') : isFranchise ? (isApprovedFranchise ? 'Approved & Zone Allocated' : 'Under Admin Review') : 'Ad-Free Experience'),
      role: serverUserData?.role || role,
      status: serverUserData?.status || (isApprovedFranchise ? 'Active' : 'Pending Approval'),
      location: serverUserData?.city || selectedCity,
      isPaidMerchant: isPaid,
      isApprovedFranchise: isApprovedFranchise
    };
    setUser(updatedUser);
    setIsAuthenticated(true);
    localStorage.setItem('offers_now_auth', 'true');
    localStorage.setItem('offers_now_user', JSON.stringify(updatedUser));
  };

  const signupUser = ({ name, email, phone, role, city, token, isNewBusiness = false }) => {
    const isBiz = role === 'Business';
    const isFranchise = role === 'Area Franchise';
    const newUser = {
      name: name,
      email: email,
      phone: phone || '+91 99999 88888',
      plan: isBiz ? 'Unpaid Merchant' : isFranchise ? 'Pending Franchise Approval' : 'Free Plan',
      planDesc: isBiz ? 'Payment Pending' : isFranchise ? 'Under Admin Review' : 'Verified Member',
      role: role || 'User',
      location: city || selectedCity,
      isPaidMerchant: !isBiz,
      isApprovedFranchise: !isFranchise
    };
    if (isBiz) {
      setBusinessPaid(false);
      localStorage.setItem('offers_now_business_paid', 'false');
    }
    if (isFranchise) {
      setFranchiseApproved(false);
      localStorage.setItem('offers_now_franchise_approved', 'false');
      // Auto-submit approval request into Admin Franchise queue
      submitFranchiseRequest({
        applicantName: name,
        email: email,
        phone: phone || '+91 99999 88888',
        zone: city || selectedCity,
        city: city || selectedCity,
        depositStatus: 'Verification Pending',
        experience: 'New Franchise Applicant',
        aadharNumber: 'XXXX-XXXX-8921',
        panNumber: 'ABCDE1234F',
        bankAccount: '918237461928',
        ifscCode: 'HDFC0001234',
        bankName: 'HDFC Bank'
      });
    }
    setUser(newUser);
    if (city) setSelectedCity(city);
    setIsAuthenticated(true);
    if (token) localStorage.setItem('offers_now_token', token);
    localStorage.setItem('offers_now_auth', 'true');
    localStorage.setItem('offers_now_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(INITIAL_USER);
    setBusinessPaid(false);
    setFranchiseApproved(false);
    localStorage.removeItem('offers_now_auth');
    localStorage.removeItem('offers_now_token');
    localStorage.removeItem('offers_now_user');
    localStorage.removeItem('offers_now_business_paid');
    localStorage.removeItem('offers_now_franchise_approved');
  };

  const switchToBusinessRole = async (businessData) => {
    const payload = {
      email: businessData?.email || user?.email,
      ownerName: businessData?.ownerName || user?.name,
      phone: businessData?.phone || user?.phone,
      city: businessData?.city || selectedCity,
      businessName: businessData?.businessName,
      category: businessData?.category || 'Mobiles',
      address: businessData?.address || '',
      lat: businessData?.lat || 17.44,
      lng: businessData?.lng || 78.45
    };

    const res = await api.switchToBusiness(payload);
    const serverUser = res?.user;
    const isPaid = Boolean(serverUser?.plan?.includes('499'));

    const updatedUser = {
      ...user,
      ...(serverUser || {}),
      name: payload.ownerName,
      email: payload.email,
      phone: payload.phone,
      location: payload.city,
      businessName: payload.businessName,
      role: 'Business',
      plan: serverUser?.plan || 'Unpaid Merchant',
      planDesc: isPaid ? 'Store Boost Active' : 'Payment Pending',
      status: serverUser?.status || 'Pending Approval',
      isPaidMerchant: isPaid
    };

    setUser(updatedUser);
    setBusinessPaid(isPaid);
    localStorage.setItem('offers_now_business_paid', isPaid ? 'true' : 'false');
    localStorage.setItem('offers_now_user', JSON.stringify(updatedUser));
    if (res?.token) {
      localStorage.setItem('offers_now_token', res.token);
    }
    fetchLiveAdminData();
    return { success: true, user: updatedUser };
  };

  const addBusinessOffer = (newOffer) => {
    setOffers((prev) => {
      const updated = [newOffer, ...prev];
      try {
        localStorage.setItem('offers_now_live_offers', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  // Admin Actions
  const addMerchant = (merchantData) => {
    const newMerchant = {
      id: `mch-${Date.now()}`,
      status: 'Verified',
      joined: 'Today',
      activeOffersCount: 1,
      totalViews: '0',
      callsReceived: 0,
      ...merchantData
    };
    setMerchants(prev => [newMerchant, ...prev]);

    // Also auto-add initial store deal to offers list
    const newOffer = {
      id: `offer-${Date.now()}`,
      title: merchantData.businessName,
      tag: 'Special Offer',
      badge: merchantData.discount || '30% OFF',
      discount: merchantData.discount || '30%',
      description: merchantData.headline || `Grand Inauguration Offer at ${merchantData.businessName}`,
      longDescription: `Exclusive retail discount at ${merchantData.businessName}. Verified by Offers NOW Admin.`,
      category: merchantData.category || 'Mobiles',
      distance: '0.8 km',
      location: `${merchantData.city || 'Hyderabad'} City`,
      phone: merchantData.phone || '+91 98765 43210',
      bannerImage: merchantData.bannerImage || 'https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=800&q=80',
      terms: ['Present offer in-store before billing', 'Cannot be combined with other coupons', 'Valid for 30 days']
    };
    setOffers(prev => [newOffer, ...prev]);
  };

  const addFranchise = (franchiseData) => {
    const newFranchise = {
      id: `frc-${Date.now()}`,
      status: 'Active',
      registeredStores: 0,
      monthlyEarnings: '₹0',
      commissionCut: '30%',
      payoutStatus: 'Ready',
      ...franchiseData
    };
    setFranchises(prev => [newFranchise, ...prev]);
  };

  const addCustomer = (customerData) => {
    const newCustomer = {
      id: `usr-${Date.now()}`,
      status: 'Active',
      joined: 'Today',
      totalClaims: 0,
      plan: 'Free Plan',
      ...customerData
    };
    setCustomers(prev => [newCustomer, ...prev]);
  };

  const toggleCustomerStatus = async (id) => {
    const current = customers.find(c => c.id === id);
    if (!current) return;
    const prevStatus = current.status;
    const nextStatus = prevStatus === 'Active' ? 'Suspended' : 'Active';
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, status: nextStatus } : c));
    try {
      const res = await api.updateUserStatus(id, nextStatus);
      if (!res?.success) throw new Error(res?.message || 'Failed to update user status');
    } catch (err) {
      setCustomers(prev => prev.map(c => c.id === id ? { ...c, status: prevStatus } : c));
      showToast(err.message || 'Could not update user status', 'error');
    }
  };

  const toggleMerchantStatus = async (id) => {
    const current = merchants.find(m => m.id === id);
    if (!current) return;
    const prevStatus = current.status;
    const nextStatus = prevStatus === 'Verified' ? 'Suspended' : 'Verified';
    setMerchants(prev => prev.map(m => m.id === id ? { ...m, status: nextStatus } : m));
    try {
      const res = await api.updateMerchantStatus(id, nextStatus);
      if (!res?.success) throw new Error(res?.message || 'Failed to update merchant status');
    } catch (err) {
      setMerchants(prev => prev.map(m => m.id === id ? { ...m, status: prevStatus } : m));
      showToast(err.message || 'Could not update merchant status', 'error');
    }
  };

  const toggleFranchiseStatus = async (id) => {
    const current = franchises.find(f => f.id === id);
    if (!current) return;
    const prevStatus = current.status;
    const nextStatus = prevStatus === 'Active' ? 'Suspended' : 'Active';
    setFranchises(prev => prev.map(f => f.id === id ? { ...f, status: nextStatus } : f));
    try {
      const res = await api.updateFranchiseStatus(id, nextStatus);
      if (!res?.success) throw new Error(res?.message || 'Failed to update franchise status');
    } catch (err) {
      setFranchises(prev => prev.map(f => f.id === id ? { ...f, status: prevStatus } : f));
      showToast(err.message || 'Could not update franchise status', 'error');
    }
  };

  // Request Queues Actions
  const submitShopRequest = async (shopData) => {
    const res = await api.submitAdminRequest('shop', shopData);
    if (res?.success && res.data) {
      setShopRequests(prev => [res.data, ...prev]);
      return res.data;
    }
    const newReq = {
      id: `req-shop-${Date.now()}`,
      requestedAt: 'Just now',
      status: 'Pending',
      ...shopData
    };
    setShopRequests(prev => [newReq, ...prev]);
    return newReq;
  };

  const approveShopRequest = async (id) => {
    const req = shopRequests.find(r => r.id === id);
    if (!req) return false;

    const res = await api.actionAdminRequest(id, 'approve');
    if (!res?.success) {
      showToast(res?.message || 'Failed to approve shop request', 'error');
      return false;
    }

    addMerchant({
      businessName: req.businessName,
      owner: req.owner,
      phone: req.phone,
      email: req.email,
      city: req.city,
      category: req.category,
      discount: req.discount || '30%',
      headline: req.notes || `Special Offer at ${req.businessName}`,
      plan: req.plan || '₹499/mo Merchant Pass'
    });

    setShopRequests(prev => prev.filter(r => r.id !== id));
    fetchLiveAdminData();
    return true;
  };

  const rejectShopRequest = async (id) => {
    const res = await api.actionAdminRequest(id, 'reject');
    if (!res?.success) {
      showToast(res?.message || 'Failed to reject shop request', 'error');
      return false;
    }
    setShopRequests(prev => prev.filter(r => r.id !== id));
    return true;
  };

  const submitFranchiseRequest = async (frcData) => {
    const res = await api.submitAdminRequest('franchise', frcData);
    if (res?.success && res.data) {
      setFranchiseRequests(prev => [res.data, ...prev]);
      return res.data;
    }
    const newReq = {
      id: `req-frc-${Date.now()}`,
      requestedAt: 'Just now',
      status: 'Pending',
      ...frcData
    };
    setFranchiseRequests(prev => [newReq, ...prev]);
    return newReq;
  };

  const approveFranchiseRequest = async (id) => {
    const req = franchiseRequests.find(r => r.id === id);
    if (!req) return false;

    const res = await api.actionAdminRequest(id, 'approve');
    if (!res?.success) {
      showToast(res?.message || 'Failed to approve franchise request', 'error');
      return false;
    }

    addFranchise({
      zone: req.zone,
      city: req.city,
      operatorName: req.applicantName,
      phone: req.phone,
      email: req.email,
      aadharNumber: req.aadharNumber,
      panNumber: req.panNumber,
      bankAccount: req.bankAccount,
      ifscCode: req.ifscCode,
      bankName: req.bankName,
      commissionCut: '30%',
      kycStatus: 'Verified'
    });

    setFranchiseRequests(prev => prev.filter(r => r.id !== id));
    fetchLiveAdminData();
    showToast(`Franchise application approved for ${req.applicantName}! Zone unlocked 🚀`, 'success');
    return true;
  };

  const rejectFranchiseRequest = async (id) => {
    const res = await api.actionAdminRequest(id, 'reject');
    if (!res?.success) {
      showToast(res?.message || 'Failed to reject franchise request', 'error');
      return false;
    }
    setFranchiseRequests(prev => prev.filter(r => r.id !== id));
    return true;
  };

  const submitOfferRequest = async (offerData) => {
    const res = await api.submitAdminRequest('offer', offerData);
    if (res?.success && res.data) {
      setOfferRequests(prev => [res.data, ...prev]);
      return res.data;
    }
    const newReq = {
      id: `req-ofr-${Date.now()}`,
      submittedAt: 'Just now',
      status: 'Pending',
      ...offerData
    };
    setOfferRequests(prev => [newReq, ...prev]);
    return newReq;
  };

  const approveOfferRequest = async (id) => {
    const req = offerRequests.find(r => r.id === id);
    if (!req) return false;

    const res = await api.actionAdminRequest(id, 'approve');
    if (!res?.success) {
      showToast(res?.message || 'Failed to approve offer request', 'error');
      return false;
    }

    const liveOffers = await api.getOffers();
    if (Array.isArray(liveOffers) && liveOffers.length > 0) {
      setOffers(liveOffers);
    }
    setOfferRequests(prev => prev.filter(r => r.id !== id));
    return true;
  };

  const rejectOfferRequest = async (id) => {
    const res = await api.actionAdminRequest(id, 'reject');
    if (!res?.success) {
      showToast(res?.message || 'Failed to reject offer request', 'error');
      return false;
    }
    setOfferRequests(prev => prev.filter(r => r.id !== id));
    return true;
  };

  const deleteOffer = async (id) => {
    const res = await api.deleteOffer(id);
    if (!res?.success) {
      showToast(res?.message || 'Failed to delete offer', 'error');
      return false;
    }
    setOffers(prev => prev.filter(o => o.id !== id));
    return true;
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        isAuthenticated,
        businessPaid,
        setBusinessPaid,
        payBusinessPass,
        franchiseApproved,
        setFranchiseApproved,
        approveFranchiseAccount,
        offers,
        setOffers,
        selectedCity,
        setSelectedCity,
        userCoords,
        detectUserLocation,
        searchQuery,
        setSearchQuery,
        savedOfferIds,
        toggleSaveOffer,
        loginAsRole,
        loginWithCredentials,
        signupUser,
        logout,
        switchToBusinessRole,
        addBusinessOffer,
        deviceFrame,
        setDeviceFrame,
        // Admin
        customers,
        merchants,
        franchises,
        adminMetrics: adminMetrics || ADMIN_METRICS,
        adminFinance,
        fetchLiveAdminData,
        addMerchant,
        addFranchise,
        addCustomer,
        toggleCustomerStatus,
        toggleMerchantStatus,
        toggleFranchiseStatus,
        deleteOffer,
        // Request Approval Queues
        shopRequests,
        franchiseRequests,
        offerRequests,
        submitShopRequest,
        approveShopRequest,
        rejectShopRequest,
        submitFranchiseRequest,
        approveFranchiseRequest,
        rejectFranchiseRequest,
        submitOfferRequest,
        approveOfferRequest,
        rejectOfferRequest,
        // Notifications & Broadcasts
        notifications,
        broadcastNotification,
        deleteNotificationItem,
        markAllNotificationsAsRead,
        fetchLiveNotifications,
        trackEngagement,
        fetchLiveOffers,
        // Toast
        toasts,
        showToast,
        removeToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
