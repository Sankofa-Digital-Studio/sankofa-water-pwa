import { TextDecoder, TextEncoder } from 'node:util';
import * as webStreams from 'node:stream/web';
import { setImmediate, clearImmediate } from 'node:timers';

for (const name of ['ReadableStream', 'WritableStream', 'TransformStream', 'TextEncoderStream', 'TextDecoderStream'] as const) {
  if (globalThis[name] === undefined) Object.defineProperty(globalThis, name, { value: webStreams[name], configurable: true });
}
Object.assign(globalThis, { TextDecoder, TextEncoder, setImmediate, clearImmediate });

// jsdom does not expose Node's structuredClone; Edge primitives require it at load time.
if (typeof globalThis.structuredClone !== 'function') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const v8 = require('node:v8') as typeof import('node:v8');
  Object.defineProperty(globalThis, 'structuredClone', {
    value: <T>(value: T): T => v8.deserialize(v8.serialize(value)) as T,
    configurable: true,
    writable: true,
  });
}

// Load only after installing the Web APIs needed by Edge primitives.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const edge = require('next/dist/compiled/@edge-runtime/primitives');
for (const name of ['Request', 'Response', 'Headers', 'FormData'] as const) {
  if (!globalThis[name]) Object.assign(globalThis, { [name]: edge[name] });
}

import '@testing-library/jest-dom';
import { mockSupabaseClient } from './mocks/supabase.mock';

// 1. Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
  redirect: jest.fn(),
}));

// 2. Mock @supabase/ssr
jest.mock('@supabase/ssr', () => ({
  createBrowserClient: jest.fn(() => mockSupabaseClient),
  createServerClient: jest.fn(() => mockSupabaseClient),
}));

// Mock @/lib/supabase/client and server
jest.mock('@/lib/supabase/client', () => ({
  createClient: jest.fn(() => mockSupabaseClient),
}));

jest.mock('@/lib/supabase/server', () => ({
  createServerClient: jest.fn(async () => mockSupabaseClient),
  createAdminClient: jest.fn(() => mockSupabaseClient),
}));

// 3. Mock global fetch
if (!global.fetch) {
  global.fetch = jest.fn();
}

// 4. Mock matchMedia for jsdom
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });

  // Mock window.print
  window.print = jest.fn();
}
