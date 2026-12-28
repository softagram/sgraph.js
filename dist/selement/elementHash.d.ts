/**
 * The hash of an element as it was at one moment. The values it is made of are
 * kept, and the hash is computed when somebody asks for it the first time.
 */
export declare class ElementHash {
    private readonly name;
    private readonly humanReadableName;
    private parent;
    private childNames;
    private readonly childCount;
    private readonly outgoingCount;
    private readonly incomingCount;
    private value?;
    constructor(name: string, humanReadableName: string, parent: ElementHash | undefined, childNames: string[], childCount: number, outgoingCount: number, incomingCount: number);
    getValue(): string;
    equals(other: ElementHash): boolean;
}
