"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemberStatus = exports.EntityType = void 0;
var EntityType;
(function (EntityType) {
    EntityType["USER"] = "USER";
    EntityType["CONTACT"] = "CONTACT";
    EntityType["AGENT"] = "AGENT";
    EntityType["CREDENTIAL"] = "credential";
})(EntityType || (exports.EntityType = EntityType = {}));
var MemberStatus;
(function (MemberStatus) {
    MemberStatus["ACTIVE"] = "ACTIVE";
    MemberStatus["INACTIVE"] = "INACTIVE";
    MemberStatus["PENDING"] = "PENDING";
})(MemberStatus || (exports.MemberStatus = MemberStatus = {}));
//# sourceMappingURL=entities.js.map