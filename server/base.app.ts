require('./lib/globals.js');

import { ErrorService } from './service/error.service';
import { ErrorType } from '../model/error.model';
import { BaseRouter } from './router/base.router';
import { Server } from './server';

export class App {
    server: Server;

    constructor(router: BaseRouter) {
        this.server = new Server(router);
    }
}

process.on('uncaughtException', (err: any) => {
    ErrorService.log(err, ErrorType.UncaughtException);
});

process.on('unhandledRejection', (err: any) => {
    ErrorService.log(err, ErrorType.UnhandledRejection);
});
