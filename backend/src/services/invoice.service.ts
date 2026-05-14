import { generateHtmlInvoice, generatePdfFromHtml } from './pdfGenerator.service';
import { v2 as cloudinary } from 'cloudinary';
import transporter from '../config/email';
import Order from '../models/Order.model';
import User from '../models/User.model';

// Configure cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ─── STARTUP SMTP CONFIG CHECK ───────────────────────────────
(function checkSmtpConfig() {
  const missing: string[] = [];
  if (!process.env.SMTP_HOST) missing.push('SMTP_HOST');
  if (!process.env.SMTP_USER) missing.push('SMTP_USER');
  if (!process.env.SMTP_PASS) missing.push('SMTP_PASS');
  if (missing.length > 0) {
    console.warn(
      `⚠️  [Invoice Service] SMTP not configured — invoice emails will be SKIPPED.\n` +
      `   Missing env vars: ${missing.join(', ')}\n` +
      `   Add them to your .env file to enable email sending.`
    );
  } else {
    console.log('✅ [Invoice Service] SMTP config found — invoice emails enabled.');
  }
})();

// ─── GENERATE PDF BUFFER ────────────────────────────────────
export const generatePDFBuffer = async (
  order: any,
  user: any
): Promise<Buffer> => {
  try {
    const trackingId = order.orderId || `ORD-${order._id.toString().slice(-8).toUpperCase()}`;
    const invoiceNo = order.invoice?.invoiceNumber || `NXP-${new Date().getFullYear()}-${order._id.toString().slice(-6).toUpperCase()}`;
    
    // map order items
    const items = (order.items || []).map((item: any) => ({
      name: item.name || item.product?.name || item.medicine?.name || 'Medicine',
      quantity: item.quantity || 1,
      price: item.price || 0,
      discountPct: item.discountPct || item.discount || 0,
    }));

    const data = {
      orderId: order._id,
      trackingId,
      invoiceNo,
      date: new Date(order.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric'
      }),
      customerName: user?.name || order.shippingAddress?.name || 'Customer',
      customerPhone: user?.phone || order.shippingAddress?.phone || '',
      customerEmail: user?.email || '',
      deliveryAddress: order.shippingAddress ? `${order.shippingAddress.addressLine1}, ${order.shippingAddress.city}` : 'Not Specified',
      paymentMethod: order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment',
      paymentStatus: order.paymentStatus === 'paid' ? 'Paid' : 'Pending',
      items,
      subtotal: order.subtotal || 0,
      deliveryCharge: order.deliveryCharge || order.deliveryFee || 0,
      taxRate: 18,
      taxAmount: order.tax || 0,
      totalAmount: order.total || 0,
      couponCode: order.couponCode,
      couponDiscount: order.couponDiscount,
    };

    const html = generateHtmlInvoice(data);
    return await generatePdfFromHtml(html);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};

// ─── UPLOAD PDF TO CLOUDINARY ────────────────────────────────
const uploadPDFToCloudinary = async (
  pdfBuffer: Buffer,
  orderId: string
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'nexus-pharmacy/invoices',
        public_id: `invoice_${orderId}_${Date.now()}`,
        resource_type: 'raw',
        format: 'pdf',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result!.secure_url);
      }
    );
    uploadStream.end(pdfBuffer);
  });
};

// ─── SEND INVOICE EMAIL ──────────────────────────────────────
const sendInvoiceEmail = async (
  userEmail: string,
  userName: string,
  order: any,
  pdfBuffer: Buffer,
  pdfUrl: string
): Promise<void> => {
  const emailHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>Order Invoice</title>
</head>
<body style="margin:0;padding:0;background:#F0F4F8;
  font-family:Arial,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0"
    style="background:#F0F4F8;padding:30px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0"
          style="background:#ffffff;border-radius:16px;
          overflow:hidden;box-shadow:0 4px 20px
          rgba(0,0,0,0.08);">

          <!-- HEADER -->
          <tr>
            <td style="padding:0;background:#fff;">
              <div style="height:8px;background:#00A8E8;width:100%;"></div>
              <div style="height:12px;background:#223247;width:100%;margin-top:8px;"></div>
              <div style="padding:32px 40px;text-align:center;">
                <p style="color:#00A8E8;margin:0 0 4px;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">
                  Your Health. Our Best Care
                </p>
                <h1 style="margin:0;font-size:36px;font-weight:900;">
                  <span style="color:#223247;">NEXUS</span><span style="color:#00A8E8;">PHARMA</span>
                </h1>
              </div>
            </td>
          </tr>

          <!-- SUCCESS BANNER -->
          <tr>
            <td style="background:#E8F5E9;padding:20px 40px;
              text-align:center;border-bottom:
              2px solid #C8E6C9;">
              <p style="margin:0;color:#2E7D32;font-size:18px;
                font-weight:700;">
                ✅ Order Confirmed & Invoice Ready!
              </p>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding:32px 40px;">
              <p style="color:#1A1A2E;font-size:16px;
                margin:0 0 8px;">
                Dear <strong>${userName}</strong>,
              </p>
              <p style="color:#607D8B;font-size:14px;
                line-height:1.6;margin:0 0 24px;">
                Thank you for your order! Your invoice is
                attached to this email as a PDF. You can
                also download it using the button below.
              </p>

              <!-- ORDER DETAILS BOX -->
              <table width="100%" cellpadding="0"
                cellspacing="0"
                style="background:#F0F7FF;border-radius:12px;
                padding:20px;margin-bottom:24px;">
                <tr>
                  <td style="padding:8px 20px;">
                    <table width="100%">
                      <tr>
                        <td style="color:#607D8B;
                          font-size:13px;">
                          Order ID
                        </td>
                        <td style="color:#1565C0;
                          font-weight:700;font-size:13px;
                          text-align:right;">
                          ${order.orderId}
                        </td>
                      </tr>
                      <tr>
                        <td style="color:#607D8B;
                          font-size:13px;padding-top:8px;">
                          Order Date
                        </td>
                        <td style="color:#1A1A2E;
                          font-size:13px;text-align:right;
                          padding-top:8px;">
                          ${new Date(order.createdAt)
                            .toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric'
                            })}
                        </td>
                      </tr>
                      <tr>
                        <td style="color:#607D8B;
                          font-size:13px;padding-top:8px;">
                          Items
                        </td>
                        <td style="color:#1A1A2E;
                          font-size:13px;text-align:right;
                          padding-top:8px;">
                          ${(order.items || []).length} item(s)
                        </td>
                      </tr>
                      <tr>
                        <td style="color:#607D8B;
                          font-size:13px;padding-top:8px;">
                          Payment
                        </td>
                        <td style="color:#4CAF50;
                          font-weight:700;font-size:13px;
                          text-align:right;padding-top:8px;">
                          ✓ PAID
                        </td>
                      </tr>
                      <tr>
                        <td
                          colspan="2"
                          style="border-top:1px solid #BBDEFB;
                          padding-top:12px;margin-top:12px;">
                        </td>
                      </tr>
                      <tr>
                        <td style="color:#1565C0;
                          font-weight:800;font-size:16px;">
                          Total Paid
                        </td>
                        <td style="color:#1565C0;
                          font-weight:800;font-size:16px;
                          text-align:right;">
                          ₹${(order.total || 0).toFixed(2)}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- ITEMS LIST -->
              <p style="color:#1A1A2E;font-weight:700;
                font-size:14px;margin:0 0 12px;">
                Items Ordered:
              </p>
              ${(order.items || []).map((item: any) => `
                <table width="100%" style="margin-bottom:8px;">
                  <tr>
                    <td style="color:#455A64;font-size:13px;">
                      ${item.name}
                      <span style="color:#90A4AE;">
                        × ${item.quantity}
                      </span>
                    </td>
                    <td style="color:#1A1A2E;font-weight:600;
                      font-size:13px;text-align:right;">
                      ₹${((item.price || 0) *
                        (item.quantity || 1)).toFixed(2)}
                    </td>
                  </tr>
                </table>
              `).join('')}

              <!-- DOWNLOAD BUTTON -->
              <div style="text-align:center;margin:32px 0;">
                <a href="${pdfUrl}"
                  style="background:linear-gradient(
                    135deg,#1976D2,#2196F3);
                    color:#ffffff;text-decoration:none;
                    padding:14px 36px;border-radius:12px;
                    font-weight:700;font-size:15px;
                    display:inline-block;
                    box-shadow:0 4px 15px
                    rgba(33,150,243,0.4);">
                  📄 Download Invoice PDF
                </a>
              </div>

              <p style="color:#90A4AE;font-size:12px;
                text-align:center;margin:0;">
                Invoice PDF is also attached to this email
              </p>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background:#223247;padding:32px 40px;text-align:center;">
              <p style="color:#FFFFFF;font-weight:700;font-size:15px;margin:0 0 12px;letter-spacing:1px;">
                📞 96328 07786 | 70195 96570 | 96112 82052
              </p>
              <p style="color:#00A8E8;font-size:15px;margin:0 0 16px;font-weight:600;">
                ✉️ Nexuspharma.contact@gmail.com
              </p>
              <p style="color:#8A9AB0;font-size:12px;margin:16px 0 0;">
                This is an automated email. Please do not reply.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM ||
        'Nexus Pharmacy <support@nexuspharmacy.com>',
      to: userEmail,
      subject: `Invoice for Order ${order.orderId} - Nexus Pharmacy`,
      html: emailHTML,
      attachments: [
        {
          filename: `Invoice_${order.orderId}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    });
    console.log(`✅ Invoice email sent to ${userEmail}`);
  } catch (mailErr: any) {
    console.error(
      `❌ [Invoice Service] Failed to send invoice email to ${userEmail}:\n` +
      `   Error: ${mailErr.message}\n` +
      `   Code: ${mailErr.code || 'N/A'} | Response: ${mailErr.response || 'N/A'}\n` +
      `   ➜ Check SMTP_HOST, SMTP_USER, SMTP_PASS in your .env file.`
    );
    // Don't re-throw — email failure shouldn't break the whole invoice flow
  }
};

// ─── MAIN EXPORT: generateAndSendInvoice ────────────────────
export const generateAndSendInvoice = async (
  orderId: string
): Promise<string> => {
  try {
    console.log('📄 Generating invoice for order:', orderId);

    // Fetch order and user
    const order = await Order.findById(orderId).lean();
    if (!order) throw new Error('Order not found: ' + orderId);

    const user = await User.findById(order.user).lean();
    if (!user) throw new Error('User not found');

    // Check user has email
    if (!user.email) {
      console.warn(
        '⚠️ User has no email, skipping email send'
      );
    }

    // Generate PDF
    console.log('📝 Building PDF...');
    const pdfBuffer = await generatePDFBuffer(order, user);

    // Upload to Cloudinary
    let pdfUrl = '';
    try {
      console.log('☁️ Uploading to Cloudinary...');
      pdfUrl = await uploadPDFToCloudinary(
        pdfBuffer,
        order.orderId || orderId
      );

      // Update order with invoice URL
      await Order.findByIdAndUpdate(orderId, {
        'invoice.pdfUrl': pdfUrl,
        'invoice.generatedAt': new Date(),
        'invoice.invoiceNumber': `INV-${
          new Date().getFullYear()
        }-${Date.now().toString().slice(-6)}`,
      });
    } catch (cloudErr: any) {
      console.error('⚠️ Cloudinary upload failed:', cloudErr.message);
      // Continue without Cloudinary link; PDF will still be attached
    }

    // Send email if user has email
    if (user.email) {
      console.log(`📧 Sending invoice email to ${user.email}...`);
      await sendInvoiceEmail(
        user.email,
        user.name,
        order,
        pdfBuffer,
        pdfUrl
      );
    } else {
      console.warn('⚠️ [Invoice Service] User has no email address — skipping email send.');
    }

    console.log('✅ Invoice done! URL:', pdfUrl);
    return pdfUrl;

  } catch (error: any) {
    console.error('❌ Invoice error:', error.message);
    throw error;
  }
};

// Keep backward compat
export const generateInvoice = generateAndSendInvoice;
