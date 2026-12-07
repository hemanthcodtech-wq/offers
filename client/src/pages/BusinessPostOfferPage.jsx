import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import {
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  Tag,
  Calendar,
  Store,
  Phone,
  ArrowRight,
  Sparkles,
  Plus,
  Trash2,
  Layers,
  FileText,
  Clock,
  MapPin,
  Flame,
  Camera,
  Percent,
  Check
} from 'lucide-react';

export default function BusinessPostOfferPage() {
  const navigate = useNavigate();
  const { user, addBusinessOffer, selectedCity, userCoords, showToast } = useApp();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [discount, setDiscount] = useState('50%');
  const [category, setCategory] = useState('Mobiles');
  const [headline, setHeadline] = useState('');
  const [details, setDetails] = useState('');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [validTill, setValidTill] = useState('31 Dec 2026');
  
  // Multi-image state: at least 1 image, can add up to 5 images
  const [photos, setPhotos] = useState([
    'https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80'
  ]);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Preset discount pills for quick tap
  const quickDiscountPills = ['20%', '30%', '40%', '50%', '70%', 'BOGO', 'Flat ₹500'];

  const samplePhotoGallery = [
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
  ];

  const handleAddSamplePhoto = () => {
    const remaining = samplePhotoGallery.filter(url => !photos.includes(url));
    if (remaining.length > 0 && photos.length < 5) {
      setPhotos([...photos, remaining[0]]);
      showToast('Sample deal photo added', 'info');
    } else if (photos.length >= 5) {
      showToast('Maximum 5 photos allowed per offer', 'warning');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (photos.length >= 5) {
      showToast('Maximum 5 photos allowed', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      setIsUploadingImage(true);
      try {
        const res = await api.uploadImage(reader.result, 'offers-now/deals');
        if (res && res.success && res.url) {
          setPhotos(prev => [...prev, res.url]);
          showToast('Image uploaded to Cloudinary! ☁️', 'success');
        } else {
          showToast(res?.message || 'Cloudinary upload failed. Check server/.env keys.', 'error', 4500);
        }
      } catch (err) {
        showToast('Upload error: ' + err.message, 'error');
      } finally {
        setIsUploadingImage(false);
        e.target.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddCustomPhoto = (e) => {
    e.preventDefault();
    if (!newPhotoUrl.trim()) return;
    if (photos.length >= 5) {
      showToast('Maximum 5 photos allowed', 'warning');
      return;
    }
    setPhotos([...photos, newPhotoUrl.trim()]);
    setNewPhotoUrl('');
    showToast('Photo added to gallery', 'success');
  };

  const handleRemovePhoto = (index) => {
    if (photos.length <= 1) {
      showToast('At least 1 storefront/deal image is required', 'warning');
      return;
    }
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !headline.trim()) {
      showToast('Please fill in required fields', 'error');
      return;
    }

    if (photos.length === 0) {
      showToast('Please add at least one photo for your offer', 'error');
      return;
    }

    setIsSubmitting(true);

    const cityCenters = {
      Hyderabad: { lat: 17.4375, lng: 78.4482 },
      Bengaluru: { lat: 12.9716, lng: 77.5946 },
      Mumbai: { lat: 19.0760, lng: 72.8777 },
      'Delhi NCR': { lat: 28.6139, lng: 77.2090 },
      Chennai: { lat: 13.0827, lng: 80.2707 }
    };
    const fallbackCoord = cityCenters[selectedCity] || { lat: 17.4375, lng: 78.4482 };

    const offerPayload = {
      title: title.trim(),
      tag: discount.includes('BOGO') ? 'BOGO Dhamaka' : 'Special Deal',
      badge: discount.includes('%') ? discount : `${discount} OFF`,
      discount: discount.includes('%') ? discount : `${discount}%`,
      description: headline.trim(),
      longDescription: details.trim() || `Exclusive retail discount at ${title}. Present Offers NOW pass in-store.`,
      category: category,
      distance: '0.5 km',
      validTill: validTill,
      phone: phone,
      location: `${selectedCity} Central Market`,
      lat: userCoords?.lat || fallbackCoord.lat,
      lng: userCoords?.lng || fallbackCoord.lng,
      rating: 5.0,
      reviews: 1,
      postedBy: user?.role === 'Area Franchise' ? 'franchise' : 'business',
      postedByName: user?.name || 'Verified Partner',
      postedByRole: user?.role || 'Business',
      bannerImage: photos[0],
      storeFrontImage: photos[1] || photos[0],
      gallery: photos,
      terms: ['Present Offers NOW pass before billing', 'Valid on in-store walk-in purchases']
    };

    try {
      // 1. Post to Neon Database via Backend API
      const res = await api.postOffer(offerPayload);
      const insertedOffer = res.data || { ...offerPayload, id: `merchant-offer-${Date.now()}` };

      // 2. Add to context and local storage immediately
      addBusinessOffer(insertedOffer);

      setIsSubmitting(false);
      setSuccess(true);
      showToast('Offer inserted into Neon DB and broadcasted live! 🚀', 'success', 4000);
    } catch (err) {
      console.error('Error posting offer:', err);
      // Fallback local persistence if network glitches
      const fallbackOffer = { ...offerPayload, id: `merchant-offer-${Date.now()}` };
      addBusinessOffer(fallbackOffer);
      setIsSubmitting(false);
      setSuccess(true);
      showToast('Offer published locally', 'info');
    }
  };

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header title="Post Monthly Deal" showBack={true} showNotifications={false} />

      <div style={{ padding: '16px 18px', maxWidth: '720px', margin: '0 auto' }}>
        {/* Pass Status Card */}
        <div style={{
          background: 'linear-gradient(135deg, #201a08 0%, #15130b 100%)',
          border: '1.5px solid #ffd700',
          borderRadius: '20px',
          padding: '16px 18px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 4px 18px rgba(255, 215, 0, 0.15)'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                backgroundColor: '#ffd700',
                color: '#000',
                fontSize: '10px',
                fontWeight: '900',
                padding: '3px 8px',
                borderRadius: '8px',
                textTransform: 'uppercase'
              }}>
                Monthly Pass
              </span>
              <span style={{ fontSize: '13px', fontWeight: '900', color: '#ffffff' }}>
                ₹499/mo Active
              </span>
            </div>
            <div style={{ fontSize: '11px', color: '#a0a0a0', marginTop: '4px' }}>
              1 Deal Slot Active • Live instant edits & city-wide reach
            </div>
          </div>
          <span style={{ fontSize: '26px' }}>🏪</span>
        </div>

        {success ? (
          <div style={{
            background: 'linear-gradient(135deg, #0b2214 0%, #06150c 100%)',
            border: '1.5px solid #22c55e',
            borderRadius: '24px',
            padding: '30px 22px',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(34, 197, 94, 0.2)'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(34, 197, 94, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              border: '2px solid #22c55e'
            }}>
              <CheckCircle2 size={36} color="#22c55e" strokeWidth={2.5} />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '950', color: '#ffffff' }}>
              Offer Published Live! 🚀
            </h3>
            <p style={{ fontSize: '13px', color: '#a7f3d0', marginTop: '8px', lineHeight: '1.5' }}>
              Your store deal is now broadcasting to 50,000+ local customers in {selectedCity} on the Home feed, Deals page, and Live Radar Map.
            </p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button
                onClick={() => navigate('/offers')}
                style={{
                  flex: 1,
                  background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                  color: '#000',
                  fontWeight: '900',
                  padding: '13px',
                  borderRadius: '22px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  boxShadow: '0 4px 14px rgba(244, 180, 0, 0.4)'
                }}
              >
                View on Feed
              </button>
              <button
                onClick={() => navigate('/business/analytics')}
                style={{
                  flex: 1,
                  background: '#18181d',
                  color: '#ffd700',
                  border: '1px solid rgba(255, 215, 0, 0.4)',
                  fontWeight: '800',
                  padding: '13px',
                  borderRadius: '22px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Track Leads
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* SECTION 1: BUSINESS & DEAL ESSENTIALS */}
            <div style={{
              background: '#151518',
              border: '1px solid rgba(255, 215, 0, 0.22)',
              borderRadius: '20px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.4)'
            }}>
              <div style={{ fontSize: '13px', fontWeight: '900', color: '#ffd700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Store size={16} />
                <span>Store & Category Details</span>
              </div>

              {/* Store Name */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#aaa', fontWeight: '700', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  Business / Store Name *
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Store size={16} color="#ffd700" style={{ position: 'absolute', left: '14px' }} />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Royal Mobiles & Tech Hub"
                    style={{ paddingLeft: '42px', fontSize: '13px', height: '48px', borderRadius: '14px' }}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Category Dropdown */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#aaa', fontWeight: '700', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  Store Category *
                </label>
                <select
                  className="form-input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ paddingLeft: '14px', height: '48px', borderRadius: '14px', fontSize: '13px', appearance: 'none', cursor: 'pointer' }}
                >
                  <option value="Mobiles">📱 Mobiles & Smartphones</option>
                  <option value="Fashion">👗 Fashion & Apparel</option>
                  <option value="Grocery">🥦 Grocery & Supermarts</option>
                  <option value="Dining">🍽️ Dining, Cafes & Restaurants</option>
                  <option value="Electronics">💻 Electronics & Appliances</option>
                </select>
              </div>
            </div>

            {/* SECTION 2: DISCOUNT & OFFER HEADLINE */}
            <div style={{
              background: '#151518',
              border: '1px solid rgba(255, 215, 0, 0.22)',
              borderRadius: '20px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.4)'
            }}>
              <div style={{ fontSize: '13px', fontWeight: '900', color: '#ffd700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Percent size={16} />
                <span>Discount & Customer Pitch</span>
              </div>

              {/* Discount Tag & Quick Pills */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#aaa', fontWeight: '700', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  Discount Tag / Offer Badge *
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                  <Tag size={16} color="#ffd700" style={{ position: 'absolute', left: '14px' }} />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. 50% or Buy 1 Get 1"
                    style={{ paddingLeft: '42px', fontSize: '13px', height: '48px', borderRadius: '14px' }}
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    required
                  />
                </div>

                {/* Quick Preset Discount Pills */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {quickDiscountPills.map((pill) => (
                    <button
                      key={pill}
                      type="button"
                      onClick={() => setDiscount(pill)}
                      style={{
                        background: discount === pill ? '#ffd700' : 'rgba(255, 215, 0, 0.08)',
                        color: discount === pill ? '#000' : '#ddd',
                        border: discount === pill ? '1px solid #ffd700' : '1px solid rgba(255, 215, 0, 0.25)',
                        padding: '4px 11px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '800',
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                    >
                      {pill}
                    </button>
                  ))}
                </div>
              </div>

              {/* Headline / Offer Pitch */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#aaa', fontWeight: '700', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  Headline / Catchy Offer Pitch *
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Upto 50% Off on All 5G Smartphones & Accessories"
                  style={{ paddingLeft: '14px', fontSize: '13px', height: '48px', borderRadius: '14px' }}
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  required
                />
              </div>

              {/* Offer Terms & Details */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#aaa', fontWeight: '700', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  Offer Terms & Full In-Store Details
                </label>
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="Mention exchange bonuses, eligible models, minimum order value, or weekend redeem rules..."
                  style={{ padding: '12px 14px', resize: 'none', height: '90px', borderRadius: '14px', fontSize: '13px', lineHeight: '1.45' }}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                />
              </div>
            </div>

            {/* SECTION 3: STORE CONTACT & EXPIRY */}
            <div style={{
              background: '#151518',
              border: '1px solid rgba(255, 215, 0, 0.22)',
              borderRadius: '20px',
              padding: '18px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.4)'
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#aaa', fontWeight: '700', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  Direct Phone *
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Phone size={15} color="#ffd700" style={{ position: 'absolute', left: '12px' }} />
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="+91 98765 00000"
                    style={{ paddingLeft: '36px', fontSize: '12px', height: '46px', borderRadius: '12px' }}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#aaa', fontWeight: '700', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  Valid Until
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Calendar size={15} color="#ffd700" style={{ position: 'absolute', left: '12px' }} />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="31 Dec 2026"
                    style={{ paddingLeft: '36px', fontSize: '12px', height: '46px', borderRadius: '12px' }}
                    value={validTill}
                    onChange={(e) => setValidTill(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* SECTION 4: MULTI-IMAGE GALLERY (UPLOAD FROM DEVICE + URL + SAMPLES) */}
            <div style={{
              background: '#151518',
              border: '1.5px solid rgba(255, 215, 0, 0.3)',
              borderRadius: '20px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.4)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '13px', fontWeight: '900', color: '#ffd700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Camera size={16} />
                  <span>Store & Offer Gallery ({photos.length}/5 Photos)</span>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  {/* Upload from device hidden file input */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleFileUpload}
                  />
                  <button
                    type="button"
                    disabled={isUploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.2) 0%, rgba(212, 175, 55, 0.1) 100%)',
                      border: '1px solid #ffd700',
                      color: '#ffd700',
                      fontSize: '11px',
                      fontWeight: '800',
                      borderRadius: '12px',
                      padding: '5px 10px',
                      cursor: isUploadingImage ? 'not-allowed' : 'pointer',
                      opacity: isUploadingImage ? 0.65 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Upload size={12} />
                    <span>{isUploadingImage ? 'Uploading...' : 'Upload File'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddSamplePhoto}
                    style={{
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      color: '#fff',
                      fontSize: '11px',
                      fontWeight: '800',
                      borderRadius: '12px',
                      padding: '5px 10px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Plus size={12} />
                    <span>Sample Photo</span>
                  </button>
                </div>
              </div>

              <p style={{ fontSize: '11px', color: '#888', margin: 0 }}>
                First photo is displayed as your primary deal banner. Add up to 5 photos for storefront, interiors, and discount boards.
              </p>

              {/* Horizontal Scrollable Thumbnails with Main Badge */}
              <div style={{
                display: 'flex',
                gap: '10px',
                overflowX: 'auto',
                paddingBottom: '8px'
              }}>
                {photos.map((imgUrl, index) => (
                  <div
                    key={index}
                    style={{
                      position: 'relative',
                      minWidth: '120px',
                      height: '95px',
                      borderRadius: '14px',
                      overflow: 'hidden',
                      border: index === 0 ? '2px solid #ffd700' : '1px solid rgba(255, 255, 255, 0.2)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.6)',
                      flexShrink: 0
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={`Photo ${index + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {index === 0 && (
                      <span style={{
                        position: 'absolute',
                        bottom: '5px',
                        left: '5px',
                        backgroundColor: '#ffd700',
                        color: '#000',
                        fontSize: '9px',
                        fontWeight: '900',
                        padding: '2px 6px',
                        borderRadius: '6px'
                      }}>
                        ★ Main Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(index)}
                      style={{
                        position: 'absolute',
                        top: '5px',
                        right: '5px',
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        border: 'none',
                        color: '#ef4444',
                        borderRadius: '50%',
                        width: '24px',
                        height: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Custom URL Option */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="url"
                  className="form-input"
                  placeholder="Or paste direct image URL (Unsplash, CDN)..."
                  style={{ paddingLeft: '14px', fontSize: '12px', height: '42px', borderRadius: '12px' }}
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleAddCustomPhoto}
                  style={{
                    backgroundColor: '#1f1f24',
                    border: '1px solid rgba(255, 215, 0, 0.4)',
                    color: '#ffd700',
                    fontSize: '12px',
                    fontWeight: '800',
                    borderRadius: '12px',
                    padding: '0 14px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  Upload URL
                </button>
              </div>
            </div>

            {/* Submit CTA Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                marginTop: '4px',
                background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                color: '#000000',
                border: 'none',
                borderRadius: '28px',
                padding: '16px',
                fontSize: '16px',
                fontWeight: '950',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 6px 22px rgba(244, 180, 0, 0.5)',
                transition: 'transform 0.15s ease'
              }}
            >
              <span>{isSubmitting ? 'Publishing Live to City Feed...' : 'Publish Monthly Deal Live'}</span>
              <ArrowRight size={18} strokeWidth={2.5} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
