import express from 'express';
import { sql, isDbConnected } from '../config/db.js';
import { fallbackOffers } from '../data/seedData.js';
import { pushNotification } from './notificationRoutes.js';

const router = express.Router();

// GET all offers (with optional ?category=, ?search=, and ?franchiseEmail= filtering)
router.get('/', async (req, res) => {
  try {
    const { category, search, franchiseEmail } = req.query;

    if (isDbConnected()) {
      let rows;
      if (franchiseEmail) {
        rows = await sql`
          SELECT * FROM offers 
          WHERE status = 'Approved' AND LOWER(added_by_franchise) = ${franchiseEmail.trim().toLowerCase()} 
          ORDER BY created_at DESC
        `;
      } else {
        rows = await sql`SELECT * FROM offers WHERE status = 'Approved' ORDER BY created_at DESC`;
      }
      if (rows.length > 0) {
        // Map database columns to camelCase expected by client
        let mapped = rows.map(r => ({
          id: r.id,
          title: r.title,
          tag: r.tag,
          badge: r.badge,
          discount: r.discount,
          description: r.description,
          longDescription: r.long_description,
          category: r.category,
          distance: r.distance,
          validTill: r.valid_till,
          phone: r.phone,
          location: r.location,
          lat: r.lat,
          lng: r.lng,
          rating: r.rating ? Number(r.rating) : 5.0,
          reviews: r.reviews || 1,
          bannerImage: r.banner_image,
          storeFrontImage: r.store_front_image,
          gallery: Array.isArray(r.gallery) ? r.gallery : (r.banner_image ? [r.banner_image] : []),
          postedBy: r.posted_by || 'business',
          postedByRole: r.posted_by_role || 'Business',
          viewsCount: r.views_count || 0,
          callsCount: r.calls_count || 0,
          mapsCount: r.maps_count || 0,
          qrClaimsCount: r.qr_claims_count || 0,
          terms: Array.isArray(r.terms) ? r.terms : [],
          addedByFranchise: r.added_by_franchise || null
        }));
        if (category && category !== 'All') {
          mapped = mapped.filter(o => o.category?.toLowerCase() === category.toLowerCase());
        }
        if (search) {
          const q = search.toLowerCase();
          mapped = mapped.filter(o =>
            o.title?.toLowerCase().includes(q) ||
            o.description?.toLowerCase().includes(q)
          );
        }
        return res.json({ success: true, count: mapped.length, data: mapped, source: 'neon' });
      }
    }

    // Fallback in-memory
    let result = [...fallbackOffers];
    if (franchiseEmail) {
      result = result.filter(o => o.addedByFranchise?.toLowerCase() === franchiseEmail.trim().toLowerCase());
    }
    if (category && category !== 'All') {
      result = result.filter(o => o.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      result = result.filter(o =>
        o.title.toLowerCase().includes(search.toLowerCase()) ||
        o.description.toLowerCase().includes(search.toLowerCase())
      );
    }
    res.json({ success: true, count: result.length, data: result, source: 'cache' });
  } catch (err) {
    console.error('[OFFERS] Error fetching offers:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET offer by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      const rows = await sql`SELECT * FROM offers WHERE id = ${id}`;
      if (rows.length > 0) {
        const r = rows[0];
        return res.json({
          success: true,
          data: {
            id: r.id,
            title: r.title,
            tag: r.tag,
            badge: r.badge,
            discount: r.discount,
            description: r.description,
            longDescription: r.long_description,
            category: r.category,
            distance: r.distance,
            validTill: r.valid_till,
            phone: r.phone,
            location: r.location,
            lat: r.lat,
            lng: r.lng,
            rating: r.rating ? Number(r.rating) : 5.0,
            reviews: r.reviews || 1,
            bannerImage: r.banner_image,
            storeFrontImage: r.store_front_image,
            gallery: Array.isArray(r.gallery) ? r.gallery : (r.banner_image ? [r.banner_image] : []),
            postedBy: r.posted_by || 'business',
            postedByRole: r.posted_by_role || 'Business',
            viewsCount: r.views_count || 0,
            callsCount: r.calls_count || 0,
            mapsCount: r.maps_count || 0,
            qrClaimsCount: r.qr_claims_count || 0,
            terms: Array.isArray(r.terms) ? r.terms : []
          }
        });
      }
    }

    const offer = fallbackOffers.find(o => o.id === id);
    if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });
    res.json({ success: true, data: offer });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/offers/:id/track - Track customer engagement dynamically (view, call, map, qr_claim)
router.post('/:id/track', async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body; // 'view' | 'call' | 'map' | 'qr_claim'

    if (isDbConnected()) {
      if (type === 'call') {
        await sql`UPDATE offers SET calls_count = COALESCE(calls_count, 0) + 1 WHERE id = ${id}`;
      } else if (type === 'map') {
        await sql`UPDATE offers SET maps_count = COALESCE(maps_count, 0) + 1 WHERE id = ${id}`;
      } else if (type === 'qr_claim') {
        await sql`UPDATE offers SET qr_claims_count = COALESCE(qr_claims_count, 0) + 1 WHERE id = ${id}`;
      } else {
        await sql`UPDATE offers SET views_count = COALESCE(views_count, 0) + 1 WHERE id = ${id}`;
      }
      return res.json({ success: true, message: `Tracked ${type} for offer ${id}` });
    }

    return res.json({ success: true, message: 'Fallback tracked' });
  } catch (err) {
    console.error('Error tracking offer engagement:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST new merchant offer (Dynamic DB Insertion)
router.post('/', async (req, res) => {
  try {
    const {
      title,
      tag,
      badge,
      discount,
      description,
      longDescription,
      category,
      distance,
      validTill,
      phone,
      location,
      lat,
      lng,
      bannerImage,
      storeFrontImage,
      gallery,
      postedBy,
      postedByRole,
      terms,
      addedByFranchise
    } = req.body;

    if (!title || !discount) {
      return res.status(400).json({ success: false, message: 'Title and discount are required' });
    }

    const offerId = `merchant-offer-${Date.now()}`;
    const cleanDiscount = discount.includes('%') ? discount : `${discount}%`;
    const cleanBadge = badge || (discount.includes('%') ? discount : `${discount}% OFF`);
    const cleanTag = tag || 'Special Offer';
    const cleanBanner = bannerImage || (Array.isArray(gallery) && gallery[0]) || 'https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=800&q=80';
    const cleanGallery = Array.isArray(gallery) && gallery.length > 0 ? gallery : [cleanBanner];

    const newOffer = {
      id: offerId,
      title,
      tag: cleanTag,
      badge: cleanBadge,
      discount: cleanDiscount,
      description: description || `Flat ${cleanDiscount} off at ${title}`,
      longDescription: longDescription || `Exclusive retail discount at ${title}. Present Offers NOW pass in-store.`,
      category: category || 'Mobiles',
      distance: distance || '0.5 km',
      validTill: validTill || '31 Dec 2026',
      phone: phone || '+91 98765 43210',
      location: location || 'Hyderabad Central Market',
      lat: lat ? Number(lat) : 17.44,
      lng: lng ? Number(lng) : 78.45,
      rating: 5.0,
      reviews: 1,
      bannerImage: cleanBanner,
      storeFrontImage: storeFrontImage || cleanGallery[1] || cleanBanner,
      gallery: cleanGallery,
      postedBy: postedBy || 'business',
      postedByRole: postedByRole || 'Business',
      terms: Array.isArray(terms) ? terms : ['Present Offers NOW pass before billing', 'Valid on in-store walk-in purchases'],
      addedByFranchise: addedByFranchise || null
    };

    if (isDbConnected()) {
      try {
        await sql`
          INSERT INTO offers (
            id, title, tag, badge, discount, description, long_description,
            category, distance, valid_till, phone, location, lat, lng,
            rating, reviews, banner_image, store_front_image, gallery,
            posted_by, posted_by_role, terms, status, added_by_franchise
          ) VALUES (
            ${newOffer.id}, ${newOffer.title}, ${newOffer.tag}, ${newOffer.badge},
            ${newOffer.discount}, ${newOffer.description}, ${newOffer.longDescription},
            ${newOffer.category}, ${newOffer.distance}, ${newOffer.validTill},
            ${newOffer.phone}, ${newOffer.location}, ${newOffer.lat}, ${newOffer.lng},
            ${newOffer.rating}, ${newOffer.reviews}, ${newOffer.bannerImage},
            ${newOffer.storeFrontImage}, ${JSON.stringify(newOffer.gallery)}::jsonb,
            ${newOffer.postedBy}, ${newOffer.postedByRole}, ${JSON.stringify(newOffer.terms)}::jsonb,
            'Approved', ${newOffer.addedByFranchise}
          )
        `;
        console.log(`[OFFERS] Successfully inserted new offer into Neon DB: ${newOffer.id} - ${newOffer.title}`);
      } catch (dbErr) {
        console.error('[OFFERS] Neon DB offer insert error:', dbErr.message);
      }
    }

    fallbackOffers.unshift(newOffer);

    // Automatically broadcast notification for newly published offer!
    try {
      await pushNotification({
        title: `🔥 New Deal Alert: ${newOffer.title}`,
        description: `${newOffer.title} just posted a ${newOffer.discount} discount! "${newOffer.description}". Claim in-store pass now.`,
        tag: 'New Offer',
        icon: '🏷️',
        target_role: 'All',
        offer_id: newOffer.id
      });
      console.log(`[NOTIFICATIONS] Auto-broadcasted new offer notification for ${newOffer.title}`);
    } catch (notifErr) {
      console.warn('[NOTIFICATIONS] Auto-notification note:', notifErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Offer inserted and published successfully!',
      data: newOffer
    });
  } catch (err) {
    console.error('[OFFERS] Offer post error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/offers/:id - Delete an offer from DB and fallback list
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      await sql`DELETE FROM offers WHERE id = ${id}`;
    }
    const idx = fallbackOffers.findIndex(o => o.id === id);
    if (idx !== -1) fallbackOffers.splice(idx, 1);
    res.json({ success: true, message: 'Offer deleted successfully' });
  } catch (err) {
    console.error('[OFFERS] Delete offer error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
