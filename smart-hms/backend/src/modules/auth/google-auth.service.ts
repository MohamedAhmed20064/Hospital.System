import { PrismaClient } from '@prisma/client';
import jwt, { type SignOptions } from 'jsonwebtoken';

const prisma = new PrismaClient();

interface GoogleUserInfo {
  email: string;
  name: string;
  picture?: string;
  sub: string; // Google user ID
}

export async function handleGoogleLogin(googleUser: GoogleUserInfo) {
  const { email, name, picture, sub } = googleUser;

  // Check if user exists
  let user = await prisma.user.findUnique({
    where: { email },
    include: {
      employee: true,
    },
  });

  // If user doesn't exist, create a new one
  if (!user) {
    // Create user for Google sign-in (default role: RECEPTIONIST)
    user = await prisma.user.create({
      data: {
        email,
        passwordHash: '', // No password for Google users
        role: 'RECEPTIONIST',
      },
      include: {
        employee: true,
      },
    });
  }

  // Generate JWT token
  const signOptions: SignOptions = {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  } as SignOptions;
  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET || 'your-secret-key',
    signOptions
  );

  return {
    user: {
      id: user.id,
      email: user.email,
      name: email.split('@')[0], // Use email prefix as display name
      role: user.role,
      employee: user.employee,
    },
    token,
  };
}

export async function verifyGoogleToken(token: string): Promise<GoogleUserInfo | null> {
  try {
    // Verify token with Google
    const response = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${token}`
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json() as { email: string; name: string; picture?: string; sub: string };

    return {
      email: data.email,
      name: data.name,
      picture: data.picture,
      sub: data.sub,
    };
  } catch (error) {
    console.error('Error verifying Google token:', error);
    return null;
  }
}
