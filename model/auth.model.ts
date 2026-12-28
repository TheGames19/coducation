import { Common } from "../utility/common";
import { authid, uniqueid, AuthId } from "./id.model";
import { BaseModel } from "./shared.model";

export class UserAuth implements BaseModel {
    oid: authid;
    token?: string;
    admin?: boolean; // the test account (see AuthService.setUpAdmin). Only the server sets this.
    email?: string; // optional, only for getting back in. Never put it in the sign-in token.

    constructor(public username: string, public password: string, public tenantId: uniqueid) {
        this.oid = AuthId(Common.uniqueId());
    }
}
