import { Bootstrap, Injectable } from '../config/bootstrap';
import { BaseRepository } from './base.repository';
import { authid } from '../../model/id.model';

/** One account's save: every item with the time it changed, kept as one JSON text (keys can contain dots). */
export interface UserSaveDoc {
    authOid: authid;
    blob: string;
}

@Injectable()
@Bootstrap()
export class SaveRepository extends BaseRepository {
    constructor() {
        // Saved often: no audit copies (they would fill the database).
        super('user_saves', { disableAuditLogs: true, searchGlobalObjects: true });
    }

    get(authOid: authid): Promise<UserSaveDoc> {
        return this.context.findOne({ authOid });
    }

    put(authOid: authid, blob: string): Promise<UserSaveDoc> {
        return this.context.update({ authOid }, { authOid, blob }, null, { upsert: true });
    }

    removeFor(authOid: authid): Promise<boolean> {
        if (!authOid) throw new Error('authOid is required'); // an empty filter would match everyone
        return this.context.remove({ authOid }, null);
    }
}
