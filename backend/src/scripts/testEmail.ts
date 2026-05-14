import dotenv from 'dotenv';
dotenv.config();
import transporter from '../config/email';

async function testEmail() {
  console.log('Testing email config...');
  console.log('SMTP_USER:', process.env.SMTP_USER);
  console.log('SMTP_PASS:', process.env.SMTP_PASS
    ? '✓ Set' : '❌ Missing');

  try {
    await transporter.verify();
    console.log('✅ SMTP connection successful!');

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.SMTP_USER,
      subject: 'Nexus Pharmacy - Email Test ✓',
      html: `
        <h2>Email is working!</h2>
        <p>Your Nexus Pharmacy email service is
           configured correctly.</p>
        <p style="color:green;font-weight:bold;">
          ✅ Invoices will be sent automatically
          after each order.
        </p>
      `,
    });

    console.log('✅ Test email sent!', info.messageId);
    console.log('Check your inbox:', process.env.SMTP_USER);
  } catch (err: any) {
    console.error('❌ Email test failed:', err.message);
    if (err.message.includes('Invalid login')) {
      console.log(
        '→ Fix: Use Gmail App Password, not your real password'
      );
      console.log(
        '→ Go to: myaccount.google.com → Security →' +
        ' App Passwords'
      );
    }
  }
  process.exit(0);
}

testEmail();
