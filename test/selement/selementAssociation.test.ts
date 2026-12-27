import { SElement, SElementAssociation } from '../../src/selement';
import { SGraph } from '../../src/sgraph';
describe('selement association tests', () => {
  it('should not create the same association twice', () => {
    const { element1, element2 } = createGraphAndElements();
    SElementAssociation.createUniqueElementAssociation(
      element1,
      element2,
      '',
      {}
    );
    expect(element1.outgoing.length).toBe(1);
    expect(element2.incoming.length).toBe(1);
    SElementAssociation.createUniqueElementAssociation(
      element1,
      element2,
      '',
      {}
    );
    expect(element1.outgoing.length).toBe(1);
    expect(element2.incoming.length).toBe(1);
  });
  it('should create the association twice if deptype is different', () => {
    const { element1, element2 } = createGraphAndElements();
    SElementAssociation.createUniqueElementAssociation(
      element1,
      element2,
      'deptype1',
      {}
    );
    expect(element1.outgoing.length).toBe(1);
    expect(element2.incoming.length).toBe(1);
    SElementAssociation.createUniqueElementAssociation(
      element1,
      element2,
      'deptype2',
      {}
    );
    expect(element1.outgoing.length).toBe(2);
    expect(element1.outgoing[0].deptype).toBe('deptype1');
    expect(element1.outgoing[1].deptype).toBe('deptype2');
    expect(element2.incoming.length).toBe(2);
    expect(element2.incoming[0].deptype).toBe('deptype1');
    expect(element2.incoming[1].deptype).toBe('deptype2');
  });
  it('should combine attributes of the associations', () => {
    const { element1, element2 } = createGraphAndElements();
    SElementAssociation.createUniqueElementAssociation(
      element1,
      element2,
      'deptype',
      { attribute1: 'value1' }
    );
    SElementAssociation.createUniqueElementAssociation(
      element1,
      element2,
      'deptype',
      { attribute2: 'value2' }
    );
    expect(element1.outgoing[0].getAttributes()).toEqual({
      attribute1: 'value1',
      attribute2: 'value2',
    });
  });
  it('should let the later value win when the same attribute has different values', () => {
    const { element1, element2 } = createGraphAndElements();
    const firstAttributes = { attribute: 'value1', other: 'kept' };
    SElementAssociation.createUniqueElementAssociation(
      element1,
      element2,
      'deptype',
      firstAttributes
    );
    const { existingOrNewAssociation, isNew } =
      SElementAssociation.createUniqueElementAssociation(
        element1,
        element2,
        'deptype',
        { attribute: 'value2' }
      );
    expect(isNew).toBe(false);
    expect(element1.outgoing).toEqual([existingOrNewAssociation]);
    expect(element2.incoming).toEqual([existingOrNewAssociation]);
    expect(existingOrNewAssociation.getAttributes()).toEqual({
      attribute: 'value2',
      other: 'kept',
    });
    // The caller's own object stays as it was
    expect(firstAttributes).toEqual({ attribute: 'value1', other: 'kept' });
  });
});

const createGraphAndElements = () => {
  const graph = new SGraph(new SElement('root', undefined));
  const element1 = graph.createOrGetElementFromPath('/test/element1');
  const element2 = graph.createOrGetElementFromPath('/test/element2');
  return { element1, element2 };
};
