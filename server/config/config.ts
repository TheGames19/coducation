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
if (env.CLIENT_IP_HEADER) Config.CLIENT_IP_HEADER = env.CLIENT_IP_HEADER.toLowerCase();
if (env.ALLOWED_ORIGINS) {
    Config.ALLOWED_ORIGINS = env.ALLOWED_ORIGINS.split(',').map(o => o.trim().replace(/\/$/, '')).filter(Boolean);
}
