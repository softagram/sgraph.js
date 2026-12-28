"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElementHash = void 0;
const object_hash_1 = __importDefault(require("object-hash"));
/**
 * The hash of an element as it was at one moment. The values it is made of are
 * kept, and the hash is computed when somebody asks for it the first time.
 */
class ElementHash {
    constructor(name, humanReadableName, parent, childNames, childCount, outgoingCount, incomingCount) {
        this.name = name;
        this.humanReadableName = humanReadableName;
        this.parent = parent;
        this.childNames = childNames;
        this.childCount = childCount;
        this.outgoingCount = outgoingCount;
        this.incomingCount = incomingCount;
        // Without this, every child added to a large element could keep its own
        // list of all the names before it.
        if (parent === null || parent === void 0 ? void 0 : parent.childNames.length)
            parent.getValue();
    }
    getValue() {
        var _a;
        if (this.value === undefined) {
            this.value = (0, object_hash_1.default)({
                n: this.name,
                h: this.humanReadableName,
                p: (_a = this.parent) === null || _a === void 0 ? void 0 : _a.getValue(),
                c: this.childCount,
                co: this.childNames.sort(),
                o: this.outgoingCount,
                i: this.incomingCount,
            });
            this.parent = undefined;
            this.childNames = [];
        }
        return this.value;
    }
    equals(other) {
        if (this === other)
            return true;
        // Most elements differ in these, which saves computing the hashes.
        return (this.name === other.name &&
            this.childCount === other.childCount &&
            this.outgoingCount === other.outgoingCount &&
            this.incomingCount === other.incomingCount &&
            this.getValue() === other.getValue());
    }
}
exports.ElementHash = ElementHash;
