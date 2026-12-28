export class BaseConfig {
    static ENVIRONMENT = 'dev';
    static APP_NAME = 'coducation';
    static SERVER_PORT = 8091;
    static LOAD_BALANCED_REQUEST = false;
    static DATABASE_MAINTENANCE_MODE: boolean = false;
    static SERVERLESS = false;

    static APP_API_SECRET = '';

    /** Password for the admin (testing) account. Empty = no admin. Never log it. */
    static ADMIN_PASSWORD = '';

    static MONGO_CONNECTIONS = {
        APP: { ip: '127.0.0.1:27017', db: 'coducation', user: '', password: '' },
        AUDIT: { ip: '127.0.0.1:27017', db: 'coducation', user: '', password: '' },
        LOG: { ip: '127.0.0.1:27017', db: 'coducation', user: '', password: '' },
    };

    /** Websites allowed to call the API from a browser (CORS). Empty = any. */
    static ALLOWED_ORIGINS: string[] = [];

    /** Header where a trusted proxy puts the visitor's address. Only set it when hosted behind one, or it can be faked. */
    static CLIENT_IP_HEADER = '';
}
