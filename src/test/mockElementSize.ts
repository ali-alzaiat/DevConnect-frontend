import { afterAll, beforeAll } from 'vitest';

/**
 * jsdom has no layout, so every element measures 0x0 and virtualized lists
 * render no rows. This gives elements a fixed size for the tests in the
 * calling file: scroll containers look 800px tall, rows 60px.
 */
export const mockElementSize = ({ height = 800, width = 600, rowHeight = 60 } = {}) => {
  const props = ['clientHeight', 'clientWidth', 'offsetHeight', 'offsetWidth'] as const;
  const originals = props.map((prop) => [
    prop,
    Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop)
  ]) as [string, PropertyDescriptor | undefined][];

  beforeAll(() => {
    const sizes: Record<string, number> = {
      clientHeight: height,
      clientWidth: width,
      offsetHeight: rowHeight,
      offsetWidth: width
    };
    for (const prop of props) {
      Object.defineProperty(HTMLElement.prototype, prop, {
        configurable: true,
        get: () => sizes[prop]
      });
    }
  });

  afterAll(() => {
    for (const [prop, descriptor] of originals) {
      if (descriptor) Object.defineProperty(HTMLElement.prototype, prop, descriptor);
    }
  });
};
