import hash from 'object-hash';

/**
 * The hash of an element as it was at one moment. The values it is made of are
 * kept, and the hash is computed when somebody asks for it the first time.
 */
export class ElementHash {
  private value?: string;

  constructor(
    private readonly name: string,
    private readonly humanReadableName: string,
    private parent: ElementHash | undefined,
    private childNames: string[],
    private readonly childCount: number,
    private readonly outgoingCount: number,
    private readonly incomingCount: number
  ) {
    // Without this, every child added to a large element could keep its own
    // list of all the names before it.
    if (parent?.childNames.length) parent.getValue();
  }

  getValue(): string {
    if (this.value === undefined) {
      this.value = hash({
        n: this.name,
        h: this.humanReadableName,
        p: this.parent?.getValue(),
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

  equals(other: ElementHash): boolean {
    if (this === other) return true;
    // Most elements differ in these, which saves computing the hashes.
    return (
      this.name === other.name &&
      this.childCount === other.childCount &&
      this.outgoingCount === other.outgoingCount &&
      this.incomingCount === other.incomingCount &&
      this.getValue() === other.getValue()
    );
  }
}
