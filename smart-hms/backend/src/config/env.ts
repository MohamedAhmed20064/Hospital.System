import dotenv from 'dotenv';
dotenv.config();

export const env = {
  PORT: parseInt(process.env.PORT || '4000', 10),
  DATABASE_URL: process.env.DATABASE_URL || '',
  JWT_SECRET: process.env.JWT_SECRET || 'fallback-secret-do-not-use',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  NODE_ENV: process.env.NODE_ENV || 'development',
  WHATSOTP_API_KEY: process.env.WHATSOTP_API_KEY || 'LiavGRA5XLswDen9AvqIZhhSeBareOnmepyvgNesujzA5DN8Qejai3OtFFzOsGM4',
  WHATSOTP_API_SECRET: process.env.WHATSOTP_API_SECRET || 'GxmLdwNEBb62ifIhZBo7SeecuRfVUH0a7PEBzfFcUIfz4SHaCyw60dAhkGxtxmqL',
};
