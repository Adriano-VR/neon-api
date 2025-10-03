export function isObjectEmpty(value: unknown): boolean {
    if (value === null || value === undefined) return true;

    if (typeof value !== "object") return false;

    if (Array.isArray(value)) {
        return value.length === 0;
    }

    return Object.keys(value).length === 0;
}