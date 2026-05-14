import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export class EmailService {
  static async sendOrderConfirmationEmail(user: any, order: any, invoiceUrl: string) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; padding: 20px;">
        <div style="background: linear-gradient(to right, #2196F3, #1565C0); padding: 20px; text-align: center; color: white;">
          <h1>Nexus Pharmacy</h1>
          <p>Your Health, Our Priority</p>
        </div>
        <div style="padding: 20px;">
          <h2>Your Order is Confirmed! 🎉</h2>
          <p>Hello ${user.name},</p>
          <p>Your order <strong>#${order.orderId}</strong> has been successfully placed. We are preparing it for shipment.</p>
          
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr style="background: #f5f5f5;">
              <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Medicine</th>
              <th style="padding: 10px; text-align: center; border-bottom: 1px solid #ddd;">Qty</th>
              <th style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">Price</th>
            </tr>
            ${order.items.map((item: any) => `
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
                <td style="padding: 10px; text-align: center; border-bottom: 1px solid #eee;">${item.quantity}</td>
                <td style="padding: 10px; text-align: right; border-bottom: 1px solid #eee;">₹${item.price.toFixed(2)}</td>
              </tr>
            `).join('')}
          </table>
          
          <div style="text-align: right; font-size: 18px; font-weight: bold; margin-bottom: 30px;">
            Total Amount Paid: ₹${order.total.toFixed(2)}
          </div>
          
          <div style="text-align: center; margin: 40px 0;">
            <a href="${invoiceUrl}" style="background: #2196F3; color: white; padding: 15px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 0 10px;">Download Invoice PDF</a>
          </div>
          
          <p><strong>Estimated Delivery:</strong> Tomorrow by 6:00 PM</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="color: #666; font-size: 12px;">If you have any questions, reply to this email or contact us at support@nexuspharmacy.com</p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
      to: user.email,
      subject: `Order Confirmed: #${order.orderId}`,
      html,
    });
  }

  static async sendPaymentFailedEmail(user: any, order: any) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; padding: 20px;">
        <div style="background: #f44336; padding: 20px; text-align: center; color: white;">
          <h1>Nexus Pharmacy</h1>
        </div>
        <div style="padding: 20px;">
          <h2 style="color: #f44336;">Payment Failed</h2>
          <p>Hello ${user.name},</p>
          <p>We were unable to process your payment for order <strong>#${order.orderId}</strong>.</p>
          <p>Don't worry, your order is saved! You can try payment again from the app or choose Cash on Delivery.</p>
          
          <div style="text-align: center; margin: 40px 0;">
            <a href="${process.env.FRONTEND_URL}/orders/${order._id}" style="background: #2196F3; color: white; padding: 15px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Retry Payment</a>
          </div>
          
          <p style="color: #666; font-size: 12px;">If you face any issues, contact us at support@nexuspharmacy.com</p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
      to: user.email,
      subject: `Payment Failed for Order: #${order.orderId}`,
      html,
    });
  }
}
