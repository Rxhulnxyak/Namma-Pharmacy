import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const verifySid = process.env.TWILIO_VERIFY_SID;

const client = twilio(accountSid, authToken);

export class OtpService {
  static async sendOtp(phone: string) {
    try {
      if (!verifySid) throw new Error('Twilio Verify SID not configured');
      
      const verification = await client.verify.v2.services(verifySid)
        .verifications
        .create({ to: phone, channel: 'sms' });
      
      return verification.status;
    } catch (error: any) {
      console.error('Twilio Send OTP Error:', error);
      throw new Error('Failed to send OTP');
    }
  }

  static async verifyOtp(phone: string, code: string) {
    try {
      if (!verifySid) throw new Error('Twilio Verify SID not configured');

      const verificationCheck = await client.verify.v2.services(verifySid)
        .verificationChecks
        .create({ to: phone, code });

      return verificationCheck.status === 'approved';
    } catch (error: any) {
      console.error('Twilio Verify OTP Error:', error);
      throw new Error('Failed to verify OTP');
    }
  }
}
