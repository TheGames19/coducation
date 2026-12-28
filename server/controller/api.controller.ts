import { BaseController, Post, Request, Response, AllowAnonymous, NoAuth } from './base.controller';
import { Bootstrap, Injectable } from '../config/bootstrap';
import { AuthService } from '../service/auth.service';
import { SaveService } from '../service/save.service';
import { ApiResponse } from '../../model/shared.model';
import { UserAuth } from '../../model/auth.model';
import { AuthId } from '../../model/id.model';
import { RateLimit } from '../utility/rate-limit';

const tries = new RateLimit(10, 10 * 60000);      // password tries, per username + address
const triesByIp = new RateLimit(60, 10 * 60000);  // and in total from one address
const signups = new RateLimit(40, 60 * 60000);    // new accounts per address (a whole class may share one)

@Injectable()
@Bootstrap()
@AllowAnonymous()
export class APIController extends BaseController {
	constructor(private authService: AuthService, private saveService: SaveService) {
		super();
	}

	async init(_req: Request) {
	}

	@NoAuth()
	@Post('auth/create')
	async create(req: Request, res: Response) {
		if (!signups.take(this.address(req))) return this.slowDown(res);
		this.finishSignIn(req, res, await this.authService.register(req.body.username, req.body.password, req.body.email));
	}

	@NoAuth()
	@Post('auth')
	async signIn(req: Request, res: Response) {
		if (!this.mayTry(req, String(req.body.username))) return this.slowDown(res);
		this.finishSignIn(req, res, await this.authService.login(req.body.username, req.body.password));
	}

	@Post('auth/password')
	async changePassword(req: Request, res: Response) {
		const username = req.session.user.username;
		if (!this.mayTry(req, username)) return this.slowDown(res);
		res.send(await this.authService.changePassword(username, req.body.password, req.body.newPassword));
	}

	@Post('auth/email')
	async changeEmail(req: Request, res: Response) {
		const username = req.session.user.username;
		if (!this.mayTry(req, username)) return this.slowDown(res);
		res.send(await this.authService.changeEmail(username, req.body.password, req.body.email));
	}

	/** Deletes the account and everything saved on it. Needs the password again. */
	@Post('auth/delete')
	async deleteAccount(req: Request, res: Response) {
		const { username } = req.session.user;
		if (!this.mayTry(req, username)) return this.slowDown(res);
		const check = await this.authService.login(username, req.body.password);
		if (!check.success) return this.sendError(res, 'That password isn’t right.');
		if (check.data.admin) return this.sendError(res, 'The admin account can’t be deleted here.');
		await this.saveService.remove(check.data.oid);
		await this.authService.remove(check.data.oid);
		res.send(new ApiResponse(true, null));
	}

	/** Sends this device's progress, gets everyone's combined progress back. */
	@Post('sync')
	async sync(req: Request, res: Response) {
		const { oid, username } = req.session.user;
		// The sign-in token outlives a deleted account; don't save for a ghost.
		const user = await this.authService.exists(username);
		if (!user || user.oid !== oid) return this.unauthorizedAccess(res);
		res.send(await this.saveService.sync(AuthId(oid), req.body && req.body.profiles));
	}

	/** Who is signed in. The recovery email comes back masked. */
	@Post('auth/me')
	async me(req: Request, res: Response) {
		const { oid, username } = req.session.user, user = await this.authService.exists(username);
		if (!user || user.oid !== oid) return this.unauthorizedAccess(res);
		this.sendSuccess(res, { username, email: AuthService.maskEmail(user.email), ...(user.admin && { admin: true }) });
	}

	private finishSignIn(req: Request, res: Response, result: ApiResponse<UserAuth>) {
		if (!result.success) return void res.send(result);
		req.session.start(result.data);
		this.sendSuccess(res, { username: result.data.username, token: result.data.token, ...(result.data.admin && { admin: true }) });
	}

	private mayTry(req: Request, username: string) {
		const ip = this.address(req);
		return triesByIp.take(ip) && tries.take(ip + '|' + username.toLowerCase().slice(0, 40));
	}

	private address(req: Request) {
		return req.session.getIpAddress() || '';
	}

	private slowDown(res: Response) {
		res.status(429).send(new ApiResponse(false, null, 'Too many tries. Take a break and try again in a few minutes.'));
	}
}
