import { Bootstrap, Injectable } from "../config/bootstrap";
import { BaseRepository } from "./base.repository";
import { UserAuth } from "../../model/auth.model";

@Injectable()
@Bootstrap()
export class AuthRepository extends BaseRepository {
    constructor() {
        // No audit copies: they would keep old password hashes, and a deleted account must really be gone.
        super('user_auth', { searchGlobalObjects: true, disableAuditLogs: true });
    }

    getByUsername(username: string): Promise<UserAuth> {
        return this.context.findOne({ username: username.toLowerCase() }, { password: 0 });
    }

    getByUsernameWithCredentials(username: string): Promise<UserAuth> {
        return this.context.findOne({ username: username.toLowerCase() });
    }

    update(auth: UserAuth): Promise<UserAuth> {
        auth.username = auth.username.toLowerCase();
        return super.updateObject(auth);
    }

    removeByOid(oid: string): Promise<boolean> {
        if (!oid) throw new Error('oid is required'); // an empty filter would match everyone
        return this.removeObject(oid);
    }
}
