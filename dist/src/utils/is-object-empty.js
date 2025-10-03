"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isObjectEmpty = isObjectEmpty;
function isObjectEmpty(value) {
    if (value === null || value === undefined)
        return true;
    if (typeof value !== "object")
        return false;
    if (Array.isArray(value)) {
        return value.length === 0;
    }
    return Object.keys(value).length === 0;
}
//# sourceMappingURL=is-object-empty.js.map