import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User.model';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import { redisClient } from '../config/redis';

export class AuthService {
  static async register(userData: any) {
    const { name, phone, email, password } = userData;

    // Check existing
    const query: any[] = [];
    if (phone) query.push({ phone });
    if (email) query.push({ email });

    if (query.length > 0) {
      const existingUser = await User.findOne({ $or: query });
      if (existingUser) {
        throw new Error(existingUser.phone === phone
          ? 'Phone number already registered'
          : 'Email already registered');
      }
    }

    const user = new User({
      name,
      phone,
      email: email?.toLowerCase(),
      passwordHash: password,
      authProvider: 'local'
    });

    await user.save();
    return this.generateAuthResponse(user);
  }

  static async login(identifier: string, password: string) {
    const user = await User.findOne({
      $or: [{ phone: identifier }, { email: identifier }]
    }).select('+passwordHash');

    if (!user || !(await user.comparePassword(password))) {
      throw new Error('Invalid credentials');
    }

    if (user.isBlocked) {
      throw new Error('Your account has been blocked');
    }

    user.lastLoginAt = new Date();
    await user.save();

    return this.generateAuthResponse(user);
  }

  static async generateAuthResponse(user: IUser, isNewUser: boolean = false) {
    const payload = { userId: (user as any)._id, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Store refresh token in redis for rotation/revocation
    if (redisClient.status === 'ready') {
      await redisClient.set(`refresh_token:${(user as any)._id}`, refreshToken, 'EX', 30 * 24 * 60 * 60);
    }

    return {
      isNewUser,
      user: {
        id: (user as any)._id,
        _id: (user as any)._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        authProvider: user.authProvider || 'local'
      },
      accessToken,
      refreshToken
    };
  }

  static async logout(userId: string) {
    if (redisClient.status === 'ready') {
      await redisClient.del(`refresh_token:${userId}`);
    }
  }

  static async googleAuth(googleData: any) {
    const { googleId, email, name, picture } = googleData;

    let user = await User.findOne({
      $or: [{ googleId }, { email }]
    });

    let isNewUser = false;
    if (!user) {
      isNewUser = true;
      user = new User({
        name,
        email: email?.toLowerCase(),
        googleId,
        avatar: picture,
        authProvider: 'google',
        isVerified: true,
        phone: 'G' + Date.now().toString().slice(-9),
      });
      await user.save();
    } else if (!user.googleId) {
      user.googleId = googleId;
      user.avatar = user.avatar || picture;
      user.authProvider = 'google';
      user.isVerified = true;
      await user.save();
    }

    // if phone starts with G, new user
    if(user.phone?.startsWith('G')) isNewUser = true;

    return this.generateAuthResponse(user, isNewUser);
  }

  static async twitterAuth(twitterData: any) {
    const { twitterId, name, email, profileImage } = twitterData;

    let user = await User.findOne({
      $or: [
        { twitterId },
        ...(email ? [{ email }] : [])
      ]
    });

    let isNewUser = false;
    if (!user) {
      isNewUser = true;
      user = new User({
        name,
        email: email?.toLowerCase() || null,
        twitterId,
        avatar: profileImage,
        authProvider: 'twitter',
        isVerified: true,
        phone: 'T' + Date.now().toString().slice(-9),
      });
      await user.save();
    } else if (!user.twitterId) {
      user.twitterId = twitterId;
      user.avatar = user.avatar || profileImage;
      await user.save();
    }
    
    // if phone starts with T, new user
    if(user.phone?.startsWith('T')) isNewUser = true;

    return this.generateAuthResponse(user, isNewUser);
  }

  static async refreshToken(oldRefreshToken: string) {
    // Implement token rotation logic here
    // For now, simple verification
    try {
      const decoded: any = jwt.verify(oldRefreshToken, process.env.JWT_REFRESH_SECRET!);
      const storedToken = redisClient.status === 'ready' 
        ? await redisClient.get(`refresh_token:${decoded.userId}`)
        : oldRefreshToken; // Fallback if redis is down (not ideal but avoids crash)
      
      if (redisClient.status === 'ready' && storedToken !== oldRefreshToken) {
        throw new Error('Invalid refresh token');
      }

      const user = await User.findById(decoded.userId);
      if (!user) throw new Error('User not found');

      return this.generateAuthResponse(user);
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  static async forgotPassword(identifier: string) {
    const user = await User.findOne({
      $or: [{ phone: identifier }, { email: identifier }]
    });

    if (!user) {
      throw new Error('No user found with this identifier');
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOTP = otp;
    user.resetPasswordOTPExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await user.save();

    // Log the OTP (Simulate SMS/Email)
    console.log(`\n🔑 [AUTH] RESET OTP for ${identifier}: ${otp}\n`);

    return { message: 'OTP sent successfully to your registered identifier' };
  }

  static async resetPassword(identifier: string, otp: string, newPassword: string) {
    const user = await User.findOne({
      $or: [{ phone: identifier }, { email: identifier }],
      resetPasswordOTP: otp,
      resetPasswordOTPExpires: { $gt: new Date() }
    }).select('+passwordHash');

    if (!user) {
      throw new Error('Invalid or expired OTP code');
    }

    user.passwordHash = newPassword;
    user.resetPasswordOTP = undefined;
    user.resetPasswordOTPExpires = undefined;

    await user.save();
    return { message: 'Password updated successfully. Please login with your new password.' };
  }
}
