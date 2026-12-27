import { APIController } from '../controller/api.controller';
import { BaseRouter, RouteInfo } from './base.router';

export class Router extends BaseRouter {
    init(): RouteInfo[] {
        return [{ path: this.getBaseUrl(), controller: APIController }];
    }
}
