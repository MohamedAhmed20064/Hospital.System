import axios from 'axios';
import { env } from '../../config/env';
import { createError } from '../../middleware/errorHandler';

const WHATSOTP_BASE = 'https://whatsotp.me/api/otp';

// In-memory store: phone -> { otpCode, expiry }
const pendingOtps = new Map<string, { otpCode: string; expiry: number }>();

// In-memory store for verified phones (phone -> expiry timestamp)
const verifiedPhones = new Map<string, number>();

/**
 * Send OTP to a phone number via WhatsOTP API
 * The API returns the otp_code in the response, so we store it locally for verification
 */
export async function sendOtp(phone: string) {
  try {
    const response = await axios.post(
      `${WHATSOTP_BASE}/send`,
      { phone },
      {
        headers: {
          'X-API-Key': env.WHATSOTP_API_KEY,
          'X-API-Secret': env.WHATSOTP_API_SECRET,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      },
    );

    // Store the OTP code returned by the API for local verification
    const otpCode = response.data?.otp_code;
    if (otpCode) {
      pendingOtps.set(phone, {
        otpCode: String(otpCode),
        expiry: Date.now() + 10 * 60 * 1000, // 10 minutes
      });
    }

    return { success: true, message: 'OTP sent successfully' };
  } catch (error: any) {
    const msg = error.response?.data?.message || 'Failed to send OTP';
    throw createError(400, msg);
  }
}

/**
 * Verify OTP code locally against the stored code from send response
 */
export async function verifyOtp(phone: string, otp: string) {
  const pending = pendingOtps.get(phone);

  if (!pending) {
    throw createError(400, 'لم يتم إرسال رمز تحقق لهذا الرقم. أعد الإرسال.');
  }

  if (Date.now() > pending.expiry) {
    pendingOtps.delete(phone);
    throw createError(400, 'انتهت صلاحية رمز التحقق. أعد الإرسال.');
  }

  if (pending.otpCode !== otp) {
    throw createError(400, 'رمز التحقق غير صحيح');
  }

  // OTP matches — clean up and mark as verified
  pendingOtps.delete(phone);
  verifiedPhones.set(phone, Date.now() + 10 * 60 * 1000);

  return { success: true, message: 'OTP verified successfully' };
}

/**
 * Check if a phone number has been recently verified
 */
export function isPhoneVerified(phone: string): boolean {
  const expiry = verifiedPhones.get(phone);
  if (!expiry) return false;
  if (Date.now() > expiry) {
    verifiedPhones.delete(phone);
    return false;
  }
  return true;
}

/**
 * Remove phone from verified list after registration
 */
export function clearVerifiedPhone(phone: string) {
  verifiedPhones.delete(phone);
}
