import nodemailer from 'nodemailer';
import { emailQueue } from '../queueManager';
import { logger } from '../../utils/logger';

// Configure Transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Enterprise Email Processor
 */
export const processEmailJobs = () => {
  emailQueue.process(async (job) => {
    const { type, payload } = job.data;
    const { to, subject, data } = payload;

    logger.info(`📧 Processing Email: ${type} to ${to}`);

    let html = '';

    switch (job.name) {
      case 'ORDER_CONFIRMATION':
        html = `<h1>Order Confirmed!</h1><p>Hi ${data.userName}, your order #${data.orderId} of ₹${data.total} has been placed successfully.</p>`;
        break;
      case 'PRESCRIPTION_STATUS':
        html = `<h1>Prescription Update</h1><p>Your prescription status is now: <strong>${data.status}</strong></p><p>Note: ${data.notes || 'N/A'}</p>`;
        break;
      case 'OTP_EMAIL':
        html = `<h1>Verification Code</h1><p>Your OTP is: <strong>${data.otp}</strong>. Valid for 10 minutes.</p>`;
        break;
      case 'LOW_STOCK_ALERT':
        html = `<h1>⚠️ Low Stock Alert</h1><p>Medicine: <strong>${data.name}</strong> is low on stock (${data.stock} left).</p>`;
        break;
      default:
        throw new Error('Unknown email job type');
    }

    await transporter.sendMail({
      from: `"Nexus Pharmacy" <${process.env.SMTP_USER}>`,
      to,
      subject: subject || `Update from Nexus Pharmacy`,
      html,
    });

    return { success: true };
  });
};
