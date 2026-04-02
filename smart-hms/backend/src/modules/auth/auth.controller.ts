import { Request, Response, NextFunction } from 'express';
import { registerSchema, loginSchema, sendOtpSchema, verifyOtpSchema } from './auth.schema';
import * as authService from './auth.service';
import * as otpService from './otp.service';
import * as googleAuthService from './google-auth.service';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const data = registerSchema.parse(req.body);

    // Check that phone was verified via OTP
    if (!otpService.isPhoneVerified(data.phone)) {
      return res.status(400).json({
        success: false,
        message: 'يجب التحقق من رقم الهاتف أولاً',
      });
    }

    const result = await authService.registerUser(data);
    otpService.clearVerifiedPhone(data.phone);
    res.status(201).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const data = loginSchema.parse(req.body);
    const result = await authService.loginUser(data);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function googleLogin(req: Request, res: Response, next: NextFunction) {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: 'Google credential is required',
      });
    }

    // Verify Google token
    const googleUser = await googleAuthService.verifyGoogleToken(credential);

    if (!googleUser) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Google token',
      });
    }

    // Handle login/registration
    const result = await googleAuthService.handleGoogleLogin(googleUser);

    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function me(req: Request, res: Response) {
  res.json({ success: true, user: req.user });
}

export async function sendOtp(req: Request, res: Response, next: NextFunction) {
  try {
    const data = sendOtpSchema.parse(req.body);
    const result = await otpService.sendOtp(data.phone);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function verifyOtp(req: Request, res: Response, next: NextFunction) {
  try {
    const data = verifyOtpSchema.parse(req.body);
    const result = await otpService.verifyOtp(data.phone, data.otp);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
