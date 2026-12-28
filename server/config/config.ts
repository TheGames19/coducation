import * as fs from 'fs';
import * as path from 'path';
import { BaseConfig } from './config.base';

export const Config = BaseConfig;

// Settings come from environment variables: the host's dashboard when hosted, or
// server/config/secrets.env on your own computer (see scripts/make-secrets.cjs).
const env = process.env;
if (env.ENVIRONMENT) Config.ENVIRONMENT = env.ENVIRONMENT;
if (env.PORT) Config.SERVER_PORT = Number(env.PORT);
if (env.APP_API_SECRET) Config.APP_API_SECRET = env.APP_API_SECRET;
if (env.MONGO_HOST || env.MONGO_DB) {
    // e.g. cluster0.abcde.mongodb.net (Atlas) or 127.0.0.1:27017
    const mongo = { ip: env.MONGO_HOST || '127.0.0.1:27017', db: env.MONGO_DB || 'coducation', user: env.MONGO_USER || '', password: env.MONGO_PASSWORD || '' };
    Config.MONGO_CONNECTIONS = { APP: { ...mongo }, AUDIT: { ...mongo }, LOG: { ...mongo } };
}
// On your own computer the admin password is in adminpassword.txt (gitignored). A hosted server never reads
// that file, only its own setting, so a password that ends up in the repo by mistake can't open anything.
const adminFile = path.resolve(__dirname, '../../../../adminpassword.txt');
if (env.ADMIN_PASSWORD !== undefined) Config.ADMIN_PASSWORD = env.ADMIN_PASSWORD.trim();
else if (Config.ENVIRONMENT === 'dev' && fs.existsSync(adminFile)) Config.ADMIN_PASSWORD = fs.readFileSync(adminFile, 'utf8').replace(/^\uFEFF/, '').trim();
if (env.CLIENT_IP_HEADER) Config.CLIENT_IP_HEADER = env.CLIENT_IP_HEADER.toLowerCase();
if (env.ALLOWED_ORIGINS) {
    Config.ALLOWED_ORIGINS = env.ALLOWED_ORIGINS.split(',').map(o => o.trim().replace(/\/$/, '')).filter(Boolean);
}
