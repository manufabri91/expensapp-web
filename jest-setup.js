import '@testing-library/jest-dom';

// jsdom doesn't polyfill these Web APIs. `jose` (pulled in transitively via next-auth/@auth/core
// whenever a test imports the `@/components` barrel, which re-exports every component including
// auth ones) needs TextEncoder/TextDecoder at import time.
import { TextDecoder, TextEncoder } from 'node:util';

if (typeof global.IntersectionObserver === 'undefined') {
  // JSDOM has no layout engine; HeroUI only needs the observer interface in these tests.
  global.IntersectionObserver = class IntersectionObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  };
}

if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = TextEncoder;
}
if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = TextDecoder;
}
