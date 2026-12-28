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
import { AuthService } from './service/auth.service';

// This file runs from server/dist/server/, so the site is three folders up.
const WWW = process.env.WWW_PATH || path.resolve(__dirname, '../../../www');

export class Server {
    private app: express.Application;
    private ready = false;
    private whenReady: Promise<void>;
    private setReady: () => void;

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
        // The app's own pages, like /games or /unit/loops, are all the same file.
        this.app.get(/^\/(?!api(\/|$))[^.]*$/, (_req, res) => res.sendFile(path.join(WWW, 'index.html')));

        const origins = Config.ALLOWED_ORIGINS;
        this.app.use(cors({ origin: origins.length ? origins : true, exposedHeaders: [UserHeaderKey.AppAuthorization] }));
        // A free host wakes the server with someone's sign-in: let it wait for the database.
        this.whenReady = new Promise(resolve => this.setReady = resolve);
        this.app.use('/api', async (_req, res, next) => {
            if (!this.ready) await Promise.race([this.whenReady, new Promise(resolve => setTimeout(resolve, 10000))]);
            if (this.ready) next();
            else res.status(503).json({ error: 'starting' });
        });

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
        await (<AuthService>Injector.get(AuthService)).setUpAdmin(Config.ADMIN_PASSWORD).then(line => console.log(line), err => console.error('The admin account couldn’t be set up:', err.message));
        this.initRoutes();
        this.ready = true;
        this.setReady();
        console.log('Database connected.');
    }

    private initRoutes() {
        this.router.init().forEach(route => {
            this.app.use(route.path, (<BaseController>Injector.get(route.controller)).getRouter(route.path));
        });
    }

    getApp() {
        return this.app;
    }
}
