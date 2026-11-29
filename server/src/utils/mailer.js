import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

let transporter = null;

// Configure SMTP transport if credentials are provided in .env
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
  console.log(`📧 Nodemailer configured with SMTP: ${process.env.SMTP_USER}`);
} else {
  console.log('ℹ️ SMTP credentials not set in server/.env (SMTP_USER, SMTP_PASS). Using simulated OTP delivery.');
}

/**
 * Send 6-digit verification OTP to user's email
 */
export async function sendOtpEmail(toEmail, otpCode, userName = 'Valued User') {
  const mailOptions = {
    from: `"Offers NOW" <${process.env.SMTP_USER || 'no-reply@offersnow.in'}>`,
    to: toEmail,
    subject: `🔐 Your Offers NOW Verification Code: ${otpCode}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0b0e; color: #ffffff; padding: 32px 20px; border-radius: 16px; max-width: 500px; margin: 0 auto; border: 1.5px solid #ffd700;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #ffd700; font-size: 26px; font-weight: 900; margin: 0; letter-spacing: 0.5px;">Offers NOW</h1>
          <p style="color: #a0a0ab; font-size: 12px; margin-top: 4px; text-transform: uppercase; letter-spacing: 1px;">Hyperlocal Savings Network</p>
        </div>

        <div style="background-color: #141418; border-radius: 12px; padding: 24px; border: 1px solid rgba(255, 215, 0, 0.2); text-align: center;">
          <h2 style="font-size: 18px; color: #ffffff; margin-top: 0;">Email Verification Code</h2>
          <p style="color: #b0b0b8; font-size: 13px; line-height: 1.5;">
            Hello <strong>${userName}</strong>,<br>
            Please use the following 6-digit one-time password (OTP) to complete your registration.
          </p>

          <div style="margin: 24px 0;">
            <span style="font-size: 34px; font-weight: 900; letter-spacing: 8px; color: #ffd700; background: #070709; padding: 12px 24px; border-radius: 12px; border: 1.5px dashed #ffd700; display: inline-block;">
              ${otpCode}
            </span>
          </div>

          <p style="color: #888888; font-size: 11px; margin-bottom: 0;">
            This OTP is strictly confidential and expires in <strong>10 minutes</strong>.<br>
            If you did not request this verification, please disregard this email.
          </p>
        </div>

        <div style="text-align: center; margin-top: 24px; color: #666666; font-size: 11px;">
          © ${new Date().getFullYear()} Offers NOW • Zewotech Pvt. Ltd. All rights reserved.
        </div>
      </div>
    `
  };

  if (transporter) {
    return await transporter.sendMail(mailOptions);
  } else {
    // Development fallback: Log OTP prominently to console
    console.log(`\n======================================================`);
    console.log(`📩 [SIMULATED EMAIL TO: ${toEmail}]`);
    console.log(`🔑 Verification OTP: ${otpCode}`);
    console.log(`======================================================\n`);
    return { messageId: 'simulated-otp-id' };
  }
}
