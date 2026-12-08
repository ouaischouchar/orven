import '@testing-library/jest-dom';

if (typeof window !== 'undefined' && !window.BroadcastChannel) {
  window.BroadcastChannel = class {
    constructor() {}
    postMessage() {}
    close() {}
    addEventListener() {}
    removeEventListener() {}
  };
}
