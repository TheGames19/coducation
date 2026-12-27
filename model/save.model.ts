// What an account keeps: every player profile on it. The merge rules live in
// www/js/merge.js, shared with the browser.

export interface SaveProfiles {
    [profileId: string]: { id: string; [field: string]: any };
}

/** The most room one account's save may take. */
export const SAVE_MAX_BYTES = 8000000;
