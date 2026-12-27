import * as express from 'express';
import * as path from 'path';
const cors = require('cors');
import { AddressInfo } from 'net';
import { BaseRouter } from './router/base.router';
import { Config } from './config/config';
import { Injector } from './config/bootstrap';
import { BaseController } from './controller/base.controller';
import { UserHeaderKey } from '../model/user.model';
import { Database, DatabaseConnection } from './database/database';
import { signingKeyProblem } from './lib/session';

// This file runs from server/dist/server/, so the site is three folders up.
const WWW = process.env.WWW_PATH || path.resolve(__dirname, '../../../www');

export class Server {
    private app: express.Application;
    private ready = false;

    constructor(private router: BaseRouter) {
        this.app = express();
        this.app.disable('x-powered-by');

        const keyProblem = signingKeyProblem() || (Config.APP_API_SECRET ? null : 'APP_API_SECRET is not set');
        if (keyProblem) {
            throw new Error('Sign-in keys problem: ' + keyProblem + '. Run: npm run secrets');
        }
        this.app.get('/api/health', (_req, res) => {
            res.json({ ok: true, ready: this.ready });
        });
        this.app.use('/', express.static(WWW));

        this.openDatabase();
        const server = this.app.listen(Config.SERVER_PORT, () => {
            console.log(`Coducation is at http://localhost:${(<AddressInfo>server.address()).port}`);
        });
    }

    /** The game itself works without the database, so keep serving it and keep trying. */
    private async openDatabase() {
        const ok = (await Database.openAll([DatabaseConnection.APP, DatabaseConnection.AUDIT, DatabaseConnection.LOG])).every(Boolean);
        if (!ok) {
            console.error('Could not reach the database. Accounts are off; trying again in 15 seconds.');
            setTimeout(() => {
                Database.open(DatabaseConnection.APP, true).then(() => this.openDatabase());
            }, 15000);
            return;
        }
        const db = Database.getMongo();
        await db.collection('user_auth').createIndex({ username: 1 }, { unique: true });
        await db.collection('user_saves').createIndex({ authOid: 1 }, { unique: true });
        this.initRoutes();
        this.ready = true;
        console.log('Database connected.');
    }

    private initRoutes() {
        const origins = Config.ALLOWED_ORIGINS;
        this.app.use(cors({ origin: origins.length ? origins : true, exposedHeaders: [UserHeaderKey.AppAuthorization] }));
        this.router.init().forEach(route => {
            this.app.use(route.path, (<BaseController>Injector.get(route.controller)).getRouter(route.path));
        });
    }

    getApp() {
        return this.app;
    }
}
