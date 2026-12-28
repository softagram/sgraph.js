import hash from 'object-hash';
import { SElement, SElementAssociation } from '../../src/selement';
import { SGraph } from '../../src/sgraph';

jest.mock('object-hash', () =>
  jest.fn(jest.requireActual<typeof hash>('object-hash'))
);

const hashOf = (
  name: string,
  parentHash?: string,
  childNames: string[] = [],
  { humanReadableName = '', outgoing = 0, incoming = 0 } = {}
) =>
  hash({
    n: name,
    h: humanReadableName,
    p: parentHash,
    c: childNames.length,
    co: childNames,
    o: outgoing,
    i: incoming,
  });

describe('hash of an element', () => {
  it('stays the same between versions', () => {
    const root = new SElement('root');
    const child = new SElement('child', root);
    expect(root.getHash()).toBe('611b356da7df246efede2caa39bfe52ea22663de');
    expect(child.getHash()).toBe('c537df0bb72bf719ff6a84a075883a3288a8e919');
  });

  it('is made of the name and the hash of the parent', () => {
    const root = new SElement('');
    const a = new SElement('a', root);
    const b = new SElement('b/c', a);
    expect(root.getHash()).toBe(hashOf(''));
    expect(a.getHash()).toBe(hashOf('a', hashOf('')));
    expect(b.getHash()).toBe(hashOf('b__slash__c', hashOf('a', hashOf(''))));
  });

  it('is not changed by things that do not update it', () => {
    const root = new SElement('root');
    const a = new SElement('a', root);
    const b = new SElement('b', root);
    a.addAttribute('size', '1');
    a.setType('file');
    a.setAttributes({ other: '2' });
    a.humanReadableName = 'A';
    new SElementAssociation(a, b, 'use').initElems();
    new SElement('child', a);
    a.createOrGetElement('x/y');

    expect(root.getHash()).toBe(hashOf('root'));
    expect(a.getHash()).toBe(hashOf('a', hashOf('root')));
    expect(b.getHash()).toBe(hashOf('b', hashOf('root')));
  });

  it('takes in everything when it is updated', () => {
    const root = new SElement('root');
    const a = new SElement('a', root);
    const b = new SElement('b', root);
    new SElement('z', a);
    new SElement('c', a);
    a.humanReadableName = 'A';
    new SElementAssociation(a, b, 'use').initElems();
    a.updateHash();
    b.updateHash();
    new SElement('later', a);

    expect(a.getHash()).toBe(
      hashOf('a', hashOf('root'), ['c', 'z'], {
        humanReadableName: 'A',
        outgoing: 1,
      })
    );
    expect(b.getHash()).toBe(hashOf('b', hashOf('root'), [], { incoming: 1 }));
  });

  it('follows the children added with addChild, but not the parent', () => {
    const root = new SElement('root');
    const b = new SElement('b');
    root.addChild(b);
    root.addChild(new SElement('a'));
    expect(root.getHash()).toBe(hashOf('root', undefined, ['a', 'b']));
    expect(b.getHash()).toBe(hashOf('b'));
  });

  it('uses the hash that the parent had at that time', () => {
    const root = new SElement('root');
    const early = new SElement('early', root);
    root.addChild(new SElement('a'));
    const late = new SElement('late', root);
    root.rename('renamed');

    expect(early.getHash()).toBe(hashOf('early', hashOf('root')));
    expect(late.getHash()).toBe(
      hashOf('late', hashOf('root', undefined, ['a', 'early']))
    );
    expect(root.getHash()).toBe(
      hashOf('renamed', undefined, ['a', 'early', 'late'])
    );
  });

  it('follows a rename, for the element only', () => {
    const root = new SElement('root');
    const a = new SElement('a', root);
    const child = new SElement('child', a);
    a.rename('b');
    expect(root.getHash()).toBe(hashOf('root'));
    expect(a.getHash()).toBe(hashOf('b', hashOf('root'), ['child']));
    expect(child.getHash()).toBe(hashOf('child', hashOf('a', hashOf('root'))));
  });

  it('follows a move for both parents, but not for the moved element', () => {
    const root = new SElement('root');
    const from = new SElement('from', root);
    const to = new SElement('to', root);
    const moved = new SElement('moved', from);
    const before = moved.getHash();
    from.detachChild(moved);
    to.addChild(moved);
    expect(from.getHash()).toBe(hashOf('from', hashOf('root')));
    expect(to.getHash()).toBe(hashOf('to', hashOf('root'), ['moved']));
    expect(moved.getHash()).toBe(before);
  });

  it('is computed only when somebody asks, and only once', () => {
    const count = hash as unknown as jest.Mock;
    count.mockClear();
    const graph = SGraph.parseXml({
      data:
        '<model version="2.1"><elements><e n="a"><e n="b"><e n="c"/></e>' +
        '<e n="d"/></e></elements></model>',
    });
    graph.toXml();
    const c = graph.createOrGetElementFromPath('a/b/c')!;
    expect(c.getPath()).toBe('/a/b/c');
    expect(c.isDescendantOf(graph.rootNode)).toBe(true);
    expect(count).not.toHaveBeenCalled();

    c.getHash();
    c.getHash();
    expect(count).toHaveBeenCalledTimes(4); // c, b, a and the root
  });
});

describe('equals', () => {
  it('is true for two elements with the same hash', () => {
    expect(new SElement('a').equals(new SElement('a'))).toBe(true);
    expect(new SElement('a').equals(new SElement('b'))).toBe(false);

    const one = new SElement('x', new SElement('root'));
    const other = new SElement('x', new SElement('root'));
    expect(one.equals(other)).toBe(true);
    expect(one.equals(new SElement('x', new SElement('r')))).toBe(false);
    expect(one.equals(new SElement('x'))).toBe(false);
  });

  it('tells elements with the same name in one path apart', () => {
    const root = new SElement('');
    const outer = new SElement('src', root);
    const inner = new SElement('src', outer);
    const file = new SElement('file', inner);
    expect(inner.equals(outer)).toBe(false);
    expect(file.getPath()).toBe('/src/src/file');
  });

  it('refuses to add an element to an equal one', () => {
    expect(() => new SElement('a').addChild(new SElement('a'))).toThrow(
      'this not equal to child violation'
    );
  });
});

describe.each(['constructor', '__proto__', 'toString', 'hasOwnProperty'])(
  'child named %s',
  (name) => {
    it('is found only when it is there', () => {
      const root = new SElement('root');
      expect(root.getChildByName(name)).toBeUndefined();
      expect(root.findElement(`${name}/x`)).toBeUndefined();
      const child = root.createOrGetElement(name);
      expect(root.getChildByName(name)).toBe(child);
      expect(root.createOrGetElement(name)).toBe(child);
      expect(root.children).toEqual([child]);
      expect(Object.keys(root.childrenObject)).toEqual([name]);
    });

    it('cannot be added twice', () => {
      const root = new SElement('root');
      new SElement(name, root);
      expect(() => new SElement(name, root)).toThrow('overlapping elements');
      expect(() => root.addChild(new SElement(name))).toThrow(
        'overlapping elements'
      );
    });

    it('can be added, renamed and removed', () => {
      const root = new SElement('root');
      const child = new SElement(name);
      root.addChild(child);
      expect(root.getChildByName(name)).toBe(child);
      expect(root.getHash()).toBe(hashOf('root', undefined, [name]));
      child.rename('other');
      expect(root.getChildByName(name)).toBeUndefined();
      child.rename(name);
      expect(root.getChildByName(name)).toBe(child);
      root.detachChild(child);
      expect(root.getChildByName(name)).toBeUndefined();
      expect(root.children).toEqual([]);
    });
  }
);
