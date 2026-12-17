
import bcrypt from 'bcryptjs';
import { sql, isDbConnected } from '../config/db.js';

export async function initDb() {
  if (!isDbConnected()) return;

  try {
    // 1. Users / Customers Table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(32),
        role VARCHAR(32) DEFAULT 'User',
        city VARCHAR(128) DEFAULT 'Hyderabad',
        plan VARCHAR(128) DEFAULT 'Free Plan',
        status VARCHAR(32) DEFAULT 'Active',
        password_hash TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Ensure primary Admin account exists in DB without overwriting password resets
    const defaultAdminHash = await bcrypt.hash('Devi@2000', 10);
    await sql`
      INSERT INTO users (id, name, email, phone, role, city, plan, status, password_hash)
      VALUES ('admin-1', 'Admin Master', 'devithanyann@gmail.com', '+91 99999 00000', 'Admin', 'Hyderabad', 'Enterprise Admin', 'Active', ${defaultAdminHash})
      ON CONFLICT (email) DO NOTHING;
    `;

    // 2. Merchants Table
    await sql`
      CREATE TABLE IF NOT EXISTS merchants (
        id VARCHAR(64) PRIMARY KEY,
        business_name VARCHAR(255) NOT NULL,
        owner VARCHAR(255) NOT NULL,
        phone VARCHAR(32) NOT NULL,
        email VARCHAR(255),
        city VARCHAR(128) DEFAULT 'Hyderabad',
        category VARCHAR(128) DEFAULT 'General',
        plan VARCHAR(128) DEFAULT '₹499/mo Merchant Pass',
        status VARCHAR(32) DEFAULT 'Verified',
        added_by_franchise VARCHAR(255),
        zone VARCHAR(255),
        lat DOUBLE PRECISION DEFAULT 17.4400,
        lng DOUBLE PRECISION DEFAULT 78.4500,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Ensure lat, lng columns exist if table was already created
    try {
      await sql`ALTER TABLE merchants ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION DEFAULT 17.4400`;
      await sql`ALTER TABLE merchants ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION DEFAULT 78.4500`;
      await sql`ALTER TABLE merchants ADD COLUMN IF NOT EXISTS added_by_franchise VARCHAR(255)`;
      await sql`ALTER TABLE merchants ADD COLUMN IF NOT EXISTS zone VARCHAR(255)`;
    } catch (colErr) {}

    // 3. Offers Table
    await sql`
      CREATE TABLE IF NOT EXISTS offers (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        tag VARCHAR(128) DEFAULT 'Special Offer',
        badge VARCHAR(64) DEFAULT '50% OFF',
        discount VARCHAR(64) NOT NULL,
        description TEXT NOT NULL,
        long_description TEXT,
        category VARCHAR(128) NOT NULL,
        distance VARCHAR(64) DEFAULT '1.0 km',
        valid_till VARCHAR(64),
        phone VARCHAR(32),
        location VARCHAR(255),
        lat DOUBLE PRECISION,
        lng DOUBLE PRECISION,
        rating NUMERIC(2,1) DEFAULT 4.8,
        reviews INTEGER DEFAULT 120,
        banner_image TEXT,
        store_front_image TEXT,
        gallery JSONB DEFAULT '[]'::jsonb,
        posted_by VARCHAR(64) DEFAULT 'business',
        posted_by_role VARCHAR(64) DEFAULT 'Business',
        terms JSONB DEFAULT '[]'::jsonb,
        status VARCHAR(32) DEFAULT 'Approved',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Ensure engagement & franchise columns exist on offers table
    try {
      await sql`ALTER TABLE offers ADD COLUMN IF NOT EXISTS views_count INTEGER DEFAULT 0`;
      await sql`ALTER TABLE offers ADD COLUMN IF NOT EXISTS calls_count INTEGER DEFAULT 0`;
      await sql`ALTER TABLE offers ADD COLUMN IF NOT EXISTS maps_count INTEGER DEFAULT 0`;
      await sql`ALTER TABLE offers ADD COLUMN IF NOT EXISTS qr_claims_count INTEGER DEFAULT 0`;
      await sql`ALTER TABLE offers ADD COLUMN IF NOT EXISTS added_by_franchise VARCHAR(255)`;
    } catch (colErr) {}

    // 4. Franchises Table
    await sql`
      CREATE TABLE IF NOT EXISTS franchises (
        id VARCHAR(64) PRIMARY KEY,
        zone VARCHAR(255) NOT NULL,
        city VARCHAR(128) NOT NULL,
        operator_name VARCHAR(255) NOT NULL,
        phone VARCHAR(32) NOT NULL,
        email VARCHAR(255),
        status VARCHAR(32) DEFAULT 'Active',
        registered_stores INTEGER DEFAULT 0,
        monthly_earnings VARCHAR(64) DEFAULT '₹0',
        aadhaar VARCHAR(32),
        pan VARCHAR(32),
        bank_account VARCHAR(64),
        ifsc VARCHAR(32),
        bank_name VARCHAR(128),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 5. Verification Requests (Shop, Franchise, Deal submissions)
    await sql`
      CREATE TABLE IF NOT EXISTS requests (
        id VARCHAR(64) PRIMARY KEY,
        type VARCHAR(32) NOT NULL, -- 'shop' | 'franchise' | 'offer'
        payload JSONB NOT NULL,
        status VARCHAR(32) DEFAULT 'Pending',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 6. Broadcast Notifications (System, Deals, Alerts, Admin announcements)
    await sql`
      CREATE TABLE IF NOT EXISTS notifications (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        tag VARCHAR(64) DEFAULT 'Announcement',
        icon VARCHAR(32) DEFAULT '📢',
        target_role VARCHAR(64) DEFAULT 'All', -- 'All' | 'User' | 'Business' | 'Area Franchise'
        unread BOOLEAN DEFAULT TRUE,
        offer_id VARCHAR(64),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 7. Transactions / Payouts Table
    await sql`
      CREATE TABLE IF NOT EXISTS transactions (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        type VARCHAR(64) NOT NULL, -- 'Merchant Subscription' | 'User Pass' | 'Franchise Payout' | 'Franchise Fee'
        amount NUMERIC(12, 2) NOT NULL,
        status VARCHAR(32) DEFAULT 'Completed', -- 'Completed' | 'Pending' | 'Disbursed'
        recipient VARCHAR(255),
        details JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 8. Admin Payment QR Settings Table
    await sql`
      CREATE TABLE IF NOT EXISTS payment_settings (
        id VARCHAR(32) PRIMARY KEY DEFAULT 'default',
        qr_image_url TEXT DEFAULT '',
        upi_id VARCHAR(255) DEFAULT '',
        merchant_name VARCHAR(255) DEFAULT 'Offers NOW',
        instructions TEXT DEFAULT 'Scan the QR code with any UPI app (GPay, PhonePe, Paytm) and submit your 12-digit UTR number.',
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 9. Customer/Merchant UTR Payment Submissions Table
    await sql`
      CREATE TABLE IF NOT EXISTS payment_submissions (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64),
        customer_name VARCHAR(255) NOT NULL,
        customer_email VARCHAR(255) NOT NULL,
        customer_phone VARCHAR(64) DEFAULT '',
        role VARCHAR(64) DEFAULT 'User',
        plan_type VARCHAR(128) NOT NULL,
        amount NUMERIC(12, 2) NOT NULL,
        utr_number VARCHAR(128) NOT NULL,
        status VARCHAR(32) DEFAULT 'Pending',
        admin_note TEXT DEFAULT '',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        reviewed_at TIMESTAMP WITH TIME ZONE
      );
    `;

    console.log('✅ Neon Postgres Database tables verified & initialized successfully!');
  } catch (err) {
    console.error('❌ Error initializing Neon database tables:', err.message);
  }
}
