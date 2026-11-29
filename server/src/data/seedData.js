// In-memory persistent fallback store if Neon connection string is being set up
export let fallbackOffers = [
  {
    id: 'sri-sai-mobiles',
    title: 'Sri Sai Mobiles',
    tag: 'Special Offer',
    badge: '50% OFF',
    discount: '50%',
    description: 'Upto 50% Off on All Mobiles',
    longDescription: 'Get Flat 50% Off on All Mobiles for this weekend only. Exchange bonuses and zero down payment options available.',
    category: 'Mobiles',
    distance: '1.2 km',
    validTill: '30 Nov 2026',
    phone: '+91 98765 43210',
    location: 'Ameerpet, Hyderabad',
    lat: 17.4375,
    lng: 78.4482,
    rating: 4.8,
    reviews: 240,
    bannerImage: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80',
    storeFrontImage: 'https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=800&q=80',
    terms: ['Valid on selected mobile brands only', 'One redemption per customer per visit']
  },
  {
    id: 'trends-fashion',
    title: 'Trends Fashion',
    tag: 'Mega Sale',
    badge: 'Flat 40% OFF',
    discount: '40%',
    description: 'Flat 40% Off on Fashion & Apparel',
    longDescription: 'Grand season clearance across men, women, and kids ethnic and western collections.',
    category: 'Fashion',
    distance: '2.5 km',
    validTill: '05 Dec 2026',
    phone: '+91 91234 56789',
    location: 'Banjara Hills, Road No. 12, Hyderabad',
    lat: 17.4156,
    lng: 78.4350,
    rating: 4.6,
    reviews: 180,
    bannerImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    storeFrontImage: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=800&q=80',
    terms: ['Applies on fresh arrivals and selected collections']
  },
  {
    id: 'fresh-supermart',
    title: 'Fresh Supermart & Organics',
    tag: 'Weekend Dhamaka',
    badge: '30% OFF',
    discount: '30%',
    description: 'Flat 30% Off on Groceries & Fruits',
    longDescription: 'Premium organic fruits, farm-fresh vegetables, and monthly pantry essentials.',
    category: 'Grocery',
    distance: '0.8 km',
    validTill: '28 Nov 2026',
    phone: '+91 94401 23456',
    location: 'SR Nagar, Hyderabad',
    lat: 17.4430,
    lng: 78.4440,
    rating: 4.9,
    reviews: 310,
    bannerImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    storeFrontImage: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80',
    terms: ['Minimum purchase of ₹500 required']
  },
  {
    id: 'spice-kitchen',
    title: 'The Royal Spice Restaurant',
    tag: 'Chef Special',
    badge: 'BOGO',
    discount: 'Buy 1 Get 1',
    description: 'Buy 1 Biryani Get 1 Free',
    longDescription: 'Authentic Hyderabadi Dum Biryani and Tandoor delights. Order one Biryani and receive another free.',
    category: 'Dining',
    distance: '3.1 km',
    validTill: '15 Dec 2026',
    phone: '+91 98850 11223',
    location: 'Jubilee Hills, Hyderabad',
    lat: 17.4320,
    lng: 78.4070,
    rating: 4.7,
    reviews: 520,
    bannerImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    storeFrontImage: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80',
    terms: ['Dine-in only']
  }
];

export let fallbackMerchants = [
  {
    id: 'mch-1',
    businessName: 'Sri Sai Mobiles',
    owner: 'Suresh Verma',
    phone: '+91 98765 43210',
    email: 'suresh@srisaipmobiles.in',
    city: 'Hyderabad',
    category: 'Mobiles',
    plan: '₹499/mo Merchant Pass',
    status: 'Verified',
    totalViews: '12.4K',
    callsReceived: 482
  },
  {
    id: 'mch-2',
    businessName: 'Trends Fashion & Boutique',
    owner: 'Meena Kapoor',
    phone: '+91 91234 56789',
    email: 'contact@trendsfashion.in',
    city: 'Hyderabad',
    category: 'Fashion',
    plan: '₹499/mo Merchant Pass',
    status: 'Verified',
    totalViews: '8.2K',
    callsReceived: 310
  }
];

export let fallbackFranchises = [
  {
    id: 'frc-1',
    zone: 'Zone #04: Hyderabad Central & West',
    city: 'Hyderabad',
    operatorName: 'K. R. Mohan (Franchise Head)',
    phone: '+91 98480 12345',
    email: 'franchise.hyd@offersnow.in',
    status: 'Active',
    registeredStores: 88,
    monthlyEarnings: '₹1,25,430 / Mo',
    bankAccount: '•••• •••• 4589 (HDFC Bank)'
  }
];

export let fallbackRequests = [];
