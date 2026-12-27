import { App } from './base.app';
import { Router } from './router/router';

export const app = new App(new Router()).server.getApp();
