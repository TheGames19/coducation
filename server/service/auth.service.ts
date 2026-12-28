import { Bootstrap, Injectable } from '../config/bootstrap';
import { AuthRepository } from '../repository/auth.repository';
import { ApiResponse, BaseService } from './base.service';
import { AppService } from './app.service';
import { UserAuth } from '../../model/auth.model';
import { Common } from '../../utility/common';

const bcrypt = require('bcrypt');

// Accounts are for children, so they hold as little as possible: a made-up
// username and a password, never a real name. A recovery email is optional.
// Nothing sends email yet. When that's built: the address hasn't been checked, so
// confirm it first, and several accounts may share one (brothers and sisters).
const USERNAME = /^[A-Za-z0-9_-]{3,20}$/;
const EMAIL = /^[^\s@<>"',;:()[\]\\]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/;
/** The test account. Nobody can sign up with this name, or one that looks like it (admin_user). */
const ADMIN = 'adminuser';
const reserved = (name: string) => name.toLowerCase().replace(/[-_]/g, '') === ADMIN;
const TAKEN = 'That username is not available. Try another one!';
const BAD_EMAIL = 'That email doesn’t look right. Check it, or leave it empty.';

@Injectable()
@Bootstrap()
export class AuthService extends BaseService {
    private readonly saltRounds: number = Number(process.env.BCRYPT_SALT_ROUNDS ?? 12);

    constructor(protected appService: AppService, protected authRepository: AuthRepository) {
        super(appService);
    }

    private passwordProblem(password: unknown): string | null {
        if (typeof password !== 'string' || password.length < 8) return 'Your password needs at least 8 characters.';
        if (Buffer.byteLength(password) > 72) return 'That password is too long.';
        return null;
    }

    /** The tidy address, '' for none, or null when it isn't an email. */
    private cleanEmail(email: unknown): string | null {
        if (email === undefined || email === null) return '';
        if (typeof email !== 'string') return null;
        const e = email.trim().toLowerCase();
        return !e || (e.length <= 254 && EMAIL.test(e)) ? e : null;
    }

    /** Enough to recognize it, not enough to read it: k•••@mail.com */
    static maskEmail(email?: string): string {
        return email ? email[0] + '•••' + email.slice(email.lastIndexOf('@')) : '';
    }

    async register(username: unknown, password: unknown, email?: unknown): Promise<ApiResponse<UserAuth>> {
        if (typeof username !== 'string' || !USERNAME.test(username)) {
            return new ApiResponse(false, null, 'Usernames use 3 to 20 letters, numbers, - or _.');
        }
        if (reserved(username)) return new ApiResponse(false, null, TAKEN);
        const problem = this.passwordProblem(password);
        if (problem) return new ApiResponse(false, null, problem);
        if ((password as string).toLowerCase().includes(username.toLowerCase())) {
            return new ApiResponse(false, null, 'Your password can’t have your username in it.');
        }
        const recovery = this.cleanEmail(email);
        if (recovery === null) return new ApiResponse(false, null, BAD_EMAIL);
        if (await this.authRepository.getByUsername(username)) {
            return new ApiResponse(false, null, TAKEN);
        }
        const hash = await bcrypt.hash(password, this.saltRounds);
        try {
            const user = new UserAuth(username, hash, Common.uniqueId());
            if (recovery) user.email = recovery;
            const auth = await this.authRepository.update(user);
            delete auth.password;
            delete auth.email; // what we return goes into the sign-in token
            return new ApiResponse(true, auth);
        }
        catch (err) {
            // Two people picked the same name at the same moment (unique index).
            if (err && err.code === 11000) return new ApiResponse(false, null, TAKEN);
            throw err;
        }
    }

    async login(username: unknown, password: unknown): Promise<ApiResponse<UserAuth>> {
        const wrong = new ApiResponse<UserAuth>(false, null, 'That username or password isn’t right.');
        if (typeof username !== 'string' || typeof password !== 'string') return wrong;
        const auth = await this.authRepository.getByUsernameWithCredentials(username);
        if (!auth || !(await bcrypt.compare(password, auth.password))) return wrong;
        delete auth.password;
        delete auth.email;
        return new ApiResponse(true, auth);
    }

    async changePassword(username: string, password: unknown, newPassword: unknown): Promise<ApiResponse<null>> {
        const check = await this.login(username, password);
        if (!check.success) return new ApiResponse(false, null, 'Your old password isn’t right.');
        if (check.data.admin) return new ApiResponse(false, null, 'The admin password is set on the server.');
        const problem = this.passwordProblem(newPassword);
        if (problem) return new ApiResponse(false, null, problem);
        const auth = await this.authRepository.getByUsernameWithCredentials(username);
        auth.password = await bcrypt.hash(newPassword, this.saltRounds);
        await this.authRepository.update(auth);
        return new ApiResponse(true, null);
    }

    /** Adds, changes or (when empty) removes the recovery email. Needs the password, so a borrowed device can't do it. */
    async changeEmail(username: string, password: unknown, email: unknown): Promise<ApiResponse<{ email: string }>> {
        const check = await this.login(username, password);
        if (!check.success) return new ApiResponse(false, null, 'That password isn’t right.');
        const recovery = this.cleanEmail(email);
        if (recovery === null) return new ApiResponse(false, null, BAD_EMAIL);
        const auth = await this.authRepository.getByUsernameWithCredentials(username);
        auth.email = recovery;
        await this.authRepository.update(auth);
        return new ApiResponse(true, { email: AuthService.maskEmail(recovery) });
    }

    /**
     * Makes the admin account, or gives it the server's current admin password. Runs at every start.
     * The admin can open everything in the app and change their own progress. They can't see other accounts.
     * Returns a line for the log (never the password).
     */
    async setUpAdmin(password: string): Promise<string> {
        if (!password) return 'No admin password is set, so there is no admin sign-in.';
        const problem = this.passwordProblem(password);
        if (problem) return 'The admin password can’t be used. ' + problem;
        let auth = await this.authRepository.getByUsernameWithCredentials(ADMIN);
        if (auth && !auth.admin) {
            // Someone got the name before it was reserved. They keep their account and progress under another name.
            auth.username = 'player-' + String(auth.oid).slice(-8);
            await this.authRepository.update(auth);
            console.log(`An older account named ${ADMIN} is now called ${auth.username}.`);
            auth = null;
        }
        if (auth && await bcrypt.compare(password, auth.password)) return 'Admin account ready.';
        if (!auth) auth = new UserAuth(ADMIN, '', Common.uniqueId());
        auth.admin = true;
        auth.password = await bcrypt.hash(password, this.saltRounds);
        await this.authRepository.update(auth);
        return 'Admin account ready, with a new password.';
    }

    exists(username: string) {
        return this.authRepository.getByUsername(username);
    }

    remove(oid: string) {
        return this.authRepository.removeByOid(oid);
    }
}
