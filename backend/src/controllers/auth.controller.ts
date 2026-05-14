import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import User from '../models/User.model';
import bcrypt from 'bcryptjs';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const result = await AuthService.register(req.body);
      res.status(201).json({
        message: 'User registered successfully',
        data: result
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const { identifier, email, password } = req.body;
      const loginId = identifier || email;

      if (!loginId || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required',
        });
      }

      const result = await AuthService.login(loginId.trim(), password);

      // Set httpOnly cookie for refresh token
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
      });

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      });
    } catch (error: any) {
      const statusCode = error.message.includes('credentials') ? 401 : 
                        error.message.includes('blocked') ? 403 : 500;
      
      res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }
  }

  static async refresh(req: Request, res: Response) {
    try {
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
      if (!refreshToken) throw new Error('Refresh token required');

      const result = await AuthService.refreshToken(refreshToken);
      
      res.status(200).json({
        message: 'Token refreshed',
        data: result
      });
    } catch (error: any) {
      res.status(401).json({ message: error.message });
    }
  }

  static async logout(req: any, res: Response) {
    try {
      await AuthService.logout(req.user._id);
      res.clearCookie('refreshToken');
      res.status(200).json({ message: 'Logged out successfully' });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  static async googleAuth(req: Request, res: Response) {
    try {
      const result = await AuthService.googleAuth(req.body);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000
      });

      res.status(200).json({
        success: true,
        message: 'Google authentication successful',
        data: result
      });
    } catch (error: any) {
      res.status(401).json({ 
        success: false,
        message: 'Google authentication failed: ' + error.message 
      });
    }
  }

  static async twitterAuth(req: Request, res: Response) {
    try {
      const result = await AuthService.twitterAuth(req.body);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000
      });

      res.status(200).json({
        success: true,
        message: 'Twitter authentication successful',
        data: result
      });
    } catch (error: any) {
      res.status(401).json({ 
        success: false,
        message: 'Twitter authentication failed: ' + error.message 
      });
    }
  }

  static async getMe(req: any, res: Response) {
    res.status(200).json({
      data: {
        user: req.user
      }
    });
  }

  static async forgotPassword(req: Request, res: Response) {
    try {
      const { identifier } = req.body;
      if (!identifier) throw new Error('Identifier (email or phone) is required');

      const result = await AuthService.forgotPassword(identifier);
      
      // In development, we can return the OTP in the response for convenience
      const devOtp = process.env.NODE_ENV !== 'production' ? (await User.findOne({ 
        $or: [{ phone: identifier }, { email: identifier }] 
      }))?.resetPasswordOTP : null;

      res.status(200).json({
        success: true,
        message: result.message,
        ...(devOtp && { devOtp }) // Only include if found and not in prod
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async resetPassword(req: Request, res: Response) {
    try {
      const { identifier, otp, newPassword } = req.body;
      if (!identifier || !otp || !newPassword) {
        throw new Error('Identifier, OTP and new password are required');
      }

      const result = await AuthService.resetPassword(identifier, otp, newPassword);
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
