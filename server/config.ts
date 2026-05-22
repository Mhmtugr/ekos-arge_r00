// Path: server/config.ts
import dotenv from 'dotenv';
dotenv.config();

export const config = {
  jwtSecret: process.env.JWT_SECRET || 'super-secret-default-key-ekos',
  jwtExpiresIn: '1d', // tokens valid for 1 day
  port: parseInt(process.env.PORT || '3000', 10),
  cookieSecret: process.env.COOKIE_SECRET || 'cookie-secret-ekos',
};
