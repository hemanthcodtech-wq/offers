
import express from 'express';
import { sql, isDbConnected } from '../config/db.js';

const router = express.Router();

// In-memory fallback
let localNotifications = [];

// Helper to push notification (used by offer routes as well)
export async function pushNotification({ title, description, tag = 'Alert', icon = '📢', target_role = 'All', offer_id = null }) {
  const notifId = `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const notifObj = {
    id: notifId,
    title,
    description,
    tag,
    icon,
    target_role,
    unread: true,
    offer_id,
    created_at: new Date().toISOString()
  };

  localNotifications.unshift(notifObj);

  if (isDbConnected()) {
    try {
      await sql`
        INSERT INTO notifications (id, title, description, tag, icon, target_role, unread, offer_id, created_at)
        VALUES (${notifId}, ${title}, ${description}, ${tag}, ${icon}, ${target_role}, TRUE, ${offer_id}, NOW())
      `;
    } catch (err) {
      console.warn('⚠️ Could not persist notification to DB, stored in-memory:', err.message);
    }
  }

  return notifObj;
}

// GET /api/notifications - List all notifications
router.get('/', async (req, res) => {
  try {
    if (isDbConnected()) {
      const rows = await sql`SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50`;
      if (rows && rows.length > 0) {
        return res.json({ success: true, data: rows });
      }
    }
    return res.json({ success: true, data: localNotifications });
  } catch (err) {
    console.error('Error fetching notifications:', err.message);
    return res.json({ success: true, data: localNotifications });
  }
});

// POST /api/notifications - Send notification from Admin panel
router.post('/', async (req, res) => {
  try {
    const { title, description, tag, icon, target_role, offer_id } = req.body;
    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required' });
    }

    const created = await pushNotification({
      title,
      description,
      tag: tag || 'Broadcast',
      icon: icon || '📢',
      target_role: target_role || 'All',
      offer_id: offer_id || null
    });

    return res.status(201).json({
      success: true,
      message: 'Notification broadcasted successfully!',
      data: created
    });
  } catch (err) {
    console.error('Error broadcasting notification:', err.message);
    return res.status(500).json({ success: false, message: 'Server error broadcasting notification' });
  }
});

// DELETE /api/notifications/:id - Delete a notification
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    localNotifications = localNotifications.filter(n => n.id !== id);

    if (isDbConnected()) {
      await sql`DELETE FROM notifications WHERE id = ${id}`;
    }

    return res.json({ success: true, message: 'Notification removed' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
