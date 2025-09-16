import * as Joi from '@hapi/joi';
import { registerAs } from '@nestjs/config';

const common = registerAs('common', () => ({
  port: Number(process.env.PORT),
  type: process.env.NODE_ENV,
  origin: process.env.ORIGIN?.split(',') ?? '*',
}));

const auth = registerAs('auth', () => ({
  jwtSecret: process.env.JWT_SECRET,
  jwtTtl: Number(process.env.JWT_TTL) || 86400,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  jwtRefreshTtl: Number(process.env.JWT_REFRESH_TTL) || 86400,
}));

const database = registerAs('db', () => ({
  type: process.env.DB_TYPE,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  name: process.env.DB_NAME,
}));

const redis = registerAs('redis', () => ({
  host: process.env.REDIS_HOST,
  port: Number(process.env.REDIS_PORT),
  password: process.env.REDIS_PASSWORD,
}));

const admin = registerAs('admin', () => ({
  email: process.env.ADMIN_LOGIN,
  password: process.env.ADMIN_PASSWORD,
}));

const smtp = registerAs('smtp', () => ({
  email: process.env.SMTP_EMAIL,
  password: process.env.SMTP_PASSWORD,
}));

const yookassa = registerAs('yookassa', () => ({
  id: process.env.PAYMENT_ID,
  secret: process.env.PAYMENT_SECRET,
}));

export const EnvConfig = {
  envFilePath: '.env',
  validationSchema: Joi.object({
    PORT: Joi.string().required(),

    JWT_SECRET: Joi.string().required(),
    JWT_TTL: Joi.string().required(),
    JWT_REFRESH_SECRET: Joi.string().required(),
    JWT_REFRESH_TTL: Joi.string().required(),

    DB_TYPE: Joi.string().required(),
    DB_HOST: Joi.string().required(),
    DB_PORT: Joi.number().required(),
    DB_USERNAME: Joi.string().required(),
    DB_PASSWORD: Joi.string().required(),
    DB_NAME: Joi.string().required(),

    REDIS_HOST: Joi.string().required(),
    REDIS_PORT: Joi.string().required(),
    REDIS_PASSWORD: Joi.string().required(),

    ADMIN_LOGIN: Joi.string().required(),
    ADMIN_PASSWORD: Joi.string().required(),

    SMTP_EMAIL: Joi.string().required(),
    SMTP_PASSWORD: Joi.string().required(),

    PAYMENT_ID: Joi.string().required(),
    PAYMENT_SECRET: Joi.string().required(),
  }),
  load: [common, auth, database, redis, admin, smtp, yookassa],
  isGlobal: true,
};
