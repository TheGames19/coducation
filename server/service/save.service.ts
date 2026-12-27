import { Bootstrap, Injectable } from '../config/bootstrap';
import { BaseService, ApiResponse } from './base.service';
import { AppService } from './app.service';
import { SaveRepository } from '../repository/save.repository';
import { SaveProfiles, SAVE_MAX_BYTES } from '../../model/save.model';
import { authid } from '../../model/id.model';
import merger = require('../../www/js/merge.js');

// One merge at a time per account, so two devices saving at once can't undo each other.
const queues = new Map<string, Promise<unknown>>();

@Injectable()
@Bootstrap()
export class SaveService extends BaseService {

    constructor(protected appService: AppService, protected saveRepository: SaveRepository) {
        super(appService);
    }

    private serial<T>(key: string, job: () => Promise<T>): Promise<T> {
        const before = queues.get(key) || Promise.resolve();
        const run = before.catch(() => undefined).then(job);
        queues.set(key, run);
        run.finally(() => { if (queues.get(key) === run) queues.delete(key); }).catch(() => undefined);
        return run;
    }

    /** Merges a device's profiles into the account and returns the combined result. */
    sync(authOid: authid, profiles: unknown): Promise<ApiResponse<{ profiles: SaveProfiles }>> {
        return this.serial(String(authOid), async () => {
            const doc = await this.saveRepository.get(authOid);
            // A damaged save throws here rather than being replaced by an empty one.
            const saved = doc && doc.blob ? JSON.parse(doc.blob) : {};
            const merged = (merger as any).mergeProfiles(saved, profiles) as SaveProfiles;
            const blob = JSON.stringify(merged);
            if (blob.length > SAVE_MAX_BYTES) {
                return new ApiResponse(false, null, 'Your account save is full.');
            }
            if (!doc || doc.blob !== blob) await this.saveRepository.put(authOid, blob);
            return new ApiResponse(true, { profiles: merged });
        });
    }

    remove(authOid: authid) {
        return this.serial(String(authOid), () => this.saveRepository.removeFor(authOid));
    }
}
