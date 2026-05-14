import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

// ── TYPES ──────────────────────────────────────────────────
export interface InvoiceItem {
  name: string;
  quantity: number;
  price: number;
  discountPct?: number;
}

export interface InvoiceData {
  orderId: string;
  trackingId: string;
  invoiceNo: string;
  date: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  paymentMethod: string;
  paymentStatus: string;
  items: InvoiceItem[];
  subtotal: number;
  deliveryCharge: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  couponCode?: string;
  couponDiscount?: number;
}

// ── METHOD A: Download from backend (exact letterhead) ─────
export const downloadInvoiceFromBackend = async (
  orderId: string,
  trackingId: string
): Promise<void> => {
  const token  = await AsyncStorage.getItem('token');
  // ensure no trailing slash in API url
  const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  if (!token) {
    Alert.alert('Session Expired', 'Please log in again.');
    return;
  }

  const endpoint = `${apiUrl}/orders/${orderId}/invoice`;
  const fileName = `Nexus_Invoice_${trackingId}.pdf`;

  if (!FileSystem.documentDirectory) {
    throw new Error('Device storage not accessible');
  }

  const fileUri  = FileSystem.documentDirectory + fileName;

  console.log('📄 Downloading invoice from:', endpoint);

  // Download directly overwriting if exists
  const result = await FileSystem.downloadAsync(
    endpoint,
    fileUri,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/pdf',
      },
    }
  );

  if (result.status !== 200) {
    // Read the JSON body from the downloaded file to get the server's error message
    let serverMsg = `Server returned ${result.status}`;
    try {
      const body = await FileSystem.readAsStringAsync(fileUri);
      const parsed = JSON.parse(body);
      if (parsed?.message) serverMsg = parsed.message;
    } catch (_) {}
    throw new Error(serverMsg);
  }

  console.log('✅ Invoice downloaded to:', result.uri);

  // Open native share/save sheet
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri, {
      mimeType:    'application/pdf',
      dialogTitle: `Invoice - ${trackingId}`,
      UTI:         'com.adobe.pdf',
    });
  } else {
    Alert.alert(
      'Invoice Downloaded',
      `Saved as ${fileName}`,
      [{ text: 'OK' }]
    );
  }
};

// ── METHOD B: Generate HTML invoice on device (offline) ────
export const generateInvoiceOnDevice = async (
  data: InvoiceData
): Promise<void> => {

  const itemRows = data.items.map((item, i) => {
    const disc  = item.discountPct || 0;
    const total = item.quantity * item.price * (1 - disc / 100);
    return `
      <tr>
        <td>${i + 1}</td>
        <td>${item.name}</td>
        <td>${item.quantity}</td>
        <td>Rs.${item.price.toFixed(2)}</td>
        <td>${disc > 0 ? disc + '%' : '-'}</td>
        <td>Rs.${total.toFixed(2)}</td>
      </tr>
    `;
  }).join('');

  const couponRow = data.couponCode && data.couponDiscount ? `
    <div class="total-row">
      <span class="total-label">Coupon (${data.couponCode})</span>
      <span class="total-value">- Rs.${(data.couponDiscount || 0).toFixed(2)}</span>
    </div>
  ` : '';

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Invoice - ${data.trackingId}</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: 'Plus Jakarta Sans', Arial, sans-serif; background: #fff; }
      .page { width: 794px; margin: 0 auto; background: #fff; }

      /* ── EXACT HEADER using letterhead colours ── */
      .header {
        background: #1A2340;
        position: relative;
        height: 120px;
        overflow: hidden;
      }
      /* Left diagonal slashes */
      .slash-left-1 {
        position: absolute; top: 0; left: 0;
        width: 0; height: 0;
        border-style: solid;
        border-width: 120px 0 0 75px;
        border-color: transparent transparent transparent #00AEEF;
      }
      .slash-left-2 {
        position: absolute; top: 0; left: 60px;
        width: 0; height: 0;
        border-style: solid;
        border-width: 120px 0 0 55px;
        border-color: transparent transparent transparent #0099CC;
      }
      /* Right diagonal slashes */
      .slash-right-1 {
        position: absolute; top: 0; right: 0;
        width: 0; height: 0;
        border-style: solid;
        border-width: 0 75px 120px 0;
        border-color: transparent #00AEEF transparent transparent;
      }
      .slash-right-2 {
        position: absolute; top: 0; right: 60px;
        width: 0; height: 0;
        border-style: solid;
        border-width: 0 55px 120px 0;
        border-color: transparent #0099CC transparent transparent;
      }
      /* NCP badge */
      .ncp-badge {
        position: absolute; top: 14px; right: 18px;
        width: 68px; height: 68px; border-radius: 50%;
        background: #1A2340;
        border: 3px solid #00AEEF;
        display: flex; align-items: center; justify-content: center;
        flex-direction: column;
      }
      .ncp-inner {
        width: 54px; height: 54px; border-radius: 50%;
        border: 1.5px solid rgba(255,255,255,0.4);
        display: flex; align-items: center; justify-content: center;
      }
      .ncp-text { color: #00AEEF; font-size: 13px; font-weight: 800; letter-spacing: 1px; }
      /* Logo area */
      .logo-area {
        position: absolute; left: 95px; top: 12px;
      }
      .tagline { color: #00AEEF; font-size: 9px; letter-spacing: 2px; margin-bottom: 4px; }
      .logo-row { display: flex; align-items: center; }
      .logo-ne { color: #00AEEF; font-size: 42px; font-weight: 900; line-height: 1; }
      .logo-x-box {
        background: #0D1625; width: 46px; height: 48px;
        display: flex; align-items: center; justify-content: center;
        position: relative; margin: 0 2px;
      }
      .logo-x { color: #00AEEF; font-size: 42px; font-weight: 900; line-height: 1; }
      .logo-plus { color: #fff; font-size: 15px; font-weight: 900; position: absolute; top: 2px; right: 2px; }
      .logo-us { color: #00AEEF; font-size: 42px; font-weight: 900; line-height: 1; }
      .pharma-text { color: #fff; font-size: 13px; font-weight: 700; letter-spacing: 4px; margin-top: 2px; }

      /* ── BODY ── */
      .body { padding: 28px 36px; }

      /* Invoice title row */
      .title-row {
        display: flex; justify-content: space-between;
        align-items: flex-start; margin-bottom: 28px;
      }
      .invoice-title { font-size: 26px; font-weight: 900; color: #1A2340; }
      .title-underline {
        height: 3px; width: 88px; background: #00AEEF; margin-top: 4px; border-radius: 2px;
      }
      .invoice-meta { text-align: right; }
      .meta-row { font-size: 12px; color: #888; margin-bottom: 4px; }
      .meta-row span { color: #1A2340; font-weight: 700; margin-left: 8px; }

      /* Bill To + Details cards */
      .cards-row { display: flex; gap: 18px; margin-bottom: 28px; }
      .info-card {
        flex: 1; background: #F5F8FA; border-radius: 10px; padding: 16px;
      }
      .card-title {
        font-size: 10px; font-weight: 800; color: #1A2340;
        letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 6px;
      }
      .card-underline { height: 2px; width: 36px; background: #00AEEF; border-radius: 1px; margin-bottom: 10px; }
      .card-name { font-size: 14px; font-weight: 800; color: #111; margin-bottom: 4px; }
      .card-text { font-size: 11.5px; color: #888; line-height: 1.7; }
      .detail-row { display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 5px; }
      .detail-label { color: #888; }
      .detail-value { color: #1A2340; font-weight: 700; }

      /* Items table */
      .table-wrap { margin-bottom: 16px; border-radius: 8px; overflow: hidden; }
      table { width: 100%; border-collapse: collapse; }
      thead tr { background: #1A2340; }
      thead th {
        padding: 11px 8px; color: #fff; font-size: 11px;
        font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;
      }
      thead th:first-child { text-align: center; }
      thead th:nth-child(2) { text-align: left; }
      thead th:not(:nth-child(2)) { text-align: right; }
      tbody td { border-bottom: 0.5px solid #E8EEF4; padding: 10px 8px; font-size: 12px; }
      tbody td:first-child { text-align: center; }
      tbody td:nth-child(2) { text-align: left; }
      tbody td:not(:nth-child(2)) { text-align: right; }

      /* Totals */
      .totals-section { display: flex; justify-content: flex-end; margin-bottom: 20px; }
      .totals-table { width: 280px; }
      .total-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 12px; }
      .total-label { color: #888; }
      .total-value { color: #1A2340; font-weight: 600; }
      .total-divider { border: none; border-top: 1px solid #E0E8EF; margin: 8px 0; }
      .grand-total-bar {
        background: #1A2340; border-radius: 8px; padding: 10px 14px;
        display: flex; justify-content: space-between; align-items: center; margin-top: 8px;
      }
      .grand-label { color: #fff; font-size: 12px; font-weight: 800; letter-spacing: 0.5px; }
      .grand-value { color: #00AEEF; font-size: 16px; font-weight: 900; }

      /* Payment note */
      .payment-note {
        display: inline-block; background: #F5F8FA; border-radius: 8px;
        padding: 7px 14px; font-size: 11px; color: #888; margin-bottom: 20px;
      }
      .payment-note strong { color: #1A2340; }

      /* Thank you */
      .thank-you { text-align: center; padding: 10px 0 24px; }
      .thank-you p:first-child { color: #00AEEF; font-size: 13px; font-weight: 800; font-style: italic; margin-bottom: 4px; }
      .thank-you p:last-child { color: #aaa; font-size: 11px; font-style: italic; }

      /* ── EXACT FOOTER using letterhead colours ── */
      .footer {
        background: #1A2340;
        position: relative;
        height: 80px;
        overflow: hidden;
        display: flex;
        align-items: center;
        padding: 0 36px;
      }
      .footer-slash-1 {
        position: absolute; bottom: 0; right: 0;
        width: 0; height: 0;
        border-style: solid;
        border-width: 0 0 80px 90px;
        border-color: transparent transparent #00AEEF transparent;
      }
      .footer-slash-2 {
        position: absolute; bottom: 0; right: 72px;
        width: 0; height: 0;
        border-style: solid;
        border-width: 0 0 80px 65px;
        border-color: transparent transparent #0099CC transparent;
      }
      .footer-contact { display: flex; gap: 52px; align-items: center; }
      .footer-item { display: flex; align-items: center; gap: 10px; }
      .footer-circle {
        width: 34px; height: 34px; border-radius: 50%;
        background: #00AEEF;
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0;
      }
      .footer-icon { color: #fff; font-size: 15px; }
      .footer-text { color: #fff; }
      .footer-lines { font-size: 10px; line-height: 1.8; }
    </style>
  </head>
  <body>
    <div class="page">

      <div class="header">
        <div class="slash-left-1"></div>
        <div class="slash-left-2"></div>
        <div class="slash-right-1"></div>
        <div class="slash-right-2"></div>
        <div class="ncp-badge">
          <div class="ncp-inner">
            <span class="ncp-text">NCP</span>
          </div>
        </div>
        <div class="logo-area">
          <div class="tagline">YOUR HEALTH. OUR BEST CARE</div>
          <div class="logo-row">
            <div class="logo-ne">NE</div>
            <div class="logo-x-box">
              <div class="logo-x">X</div>
              <div class="logo-plus">+</div>
            </div>
            <div class="logo-us">US</div>
          </div>
          <div class="pharma-text">PHARMA</div>
        </div>
      </div>

      <div class="body">

        <div class="title-row">
          <div>
            <div class="invoice-title">INVOICE</div>
            <div class="title-underline"></div>
          </div>
          <div class="invoice-meta">
            <div class="meta-row">Invoice No <span>${data.invoiceNo}</span></div>
            <div class="meta-row">Date <span>${data.date}</span></div>
            <div class="meta-row">Order <span>${data.trackingId}</span></div>
          </div>
        </div>

        <div class="cards-row">
          <div class="info-card">
            <div class="card-title">Bill To</div>
            <div class="card-underline"></div>
            <div class="card-name">${data.customerName}</div>
            <div class="card-text">
              ${data.deliveryAddress}<br/>
              ${data.customerPhone ? 'Ph: ' + data.customerPhone : ''}<br/>
              ${data.customerEmail || ''}
            </div>
          </div>
          <div class="info-card">
            <div class="card-title">Invoice Details</div>
            <div class="card-underline"></div>
            <div class="detail-row"><span class="detail-label">Invoice No</span><span class="detail-value">${data.invoiceNo}</span></div>
            <div class="detail-row"><span class="detail-label">Date</span><span class="detail-value">${data.date}</span></div>
            <div class="detail-row"><span class="detail-label">Payment</span><span class="detail-value">${data.paymentMethod}</span></div>
            <div class="detail-row"><span class="detail-label">Status</span><span class="detail-value">${data.paymentStatus}</span></div>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Medicine / Product</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Discount</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemRows}
            </tbody>
          </table>
        </div>

        <div class="totals-section">
          <div class="totals-table">
            <div class="total-row">
              <span class="total-label">Subtotal</span><span class="total-value">Rs. ${data.subtotal.toFixed(2)}</span>
            </div>
            ${couponRow}
            <div class="total-row">
              <span class="total-label">Delivery</span><span class="total-value">${data.deliveryCharge === 0 ? 'FREE' : 'Rs. ' + data.deliveryCharge.toFixed(2)}</span>
            </div>
            <hr class="total-divider"/>
            <div class="total-row">
              <span class="total-label">GST/Tax (${data.taxRate}%)</span><span class="total-value">Rs. ${data.taxAmount.toFixed(2)}</span>
            </div>
            <div class="grand-total-bar">
              <span class="grand-label">GRAND TOTAL</span>
              <span class="grand-value">Rs. ${data.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div class="payment-note">
          Payment Method: <strong>${data.paymentMethod}</strong>
        </div>

        <div class="thank-you">
          <p>Thank you for choosing Nexus Pharma!</p>
          <p>Your Health. Our Best Care.</p>
        </div>
      </div>

      <div class="footer">
        <div class="footer-slash-1"></div>
        <div class="footer-slash-2"></div>
        <div class="footer-contact">
          <div class="footer-item">
            <div class="footer-circle">
              <span class="footer-icon">📞</span>
            </div>
            <div class="footer-text footer-lines">
              96328 07786<br/>70195 96570<br/>96112 82052
            </div>
          </div>
          <div class="footer-item">
            <div class="footer-circle">
              <span class="footer-icon">✉</span>
            </div>
            <div class="footer-text footer-lines">
              Nexuspharma.contact<br/>@gmail.com
            </div>
          </div>
        </div>
      </div>

    </div>
  </body>
  </html>
  `;

  // Generate PDF from HTML using expo-print
  const { uri } = await Print.printToFileAsync({
    html,
    base64: false,
    width:  794,
    height: 1123,
  });

  if (!FileSystem.documentDirectory) {
    throw new Error('Device storage is not accessible on this device');
  }

  const destUri = FileSystem.documentDirectory +
    `Nexus_Invoice_${data.trackingId}.pdf`;

  // Copy or move
  await FileSystem.moveAsync({ from: uri, to: destUri });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(destUri, {
      mimeType:    'application/pdf',
      dialogTitle: `Invoice - ${data.trackingId}`,
      UTI:         'com.adobe.pdf',
    });
  }
};
