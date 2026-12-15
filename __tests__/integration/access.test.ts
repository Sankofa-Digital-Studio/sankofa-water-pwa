/** @jest-environment node */
import { middleware } from '@/middleware';
import { NextRequest } from 'next/server';
import { __setMockUser } from '../mocks/supabase.mock';

it.each(['/field', '/dossiers', '/field/detail'])('guards %s', async path => {
  __setMockUser(null);
  const response = await middleware(new NextRequest('http://localhost' + path));
  const target = new URL(response.headers.get('location')!);
  expect(target.pathname).toBe('/auth/login');
  expect(target.searchParams.get('redirectTo')).toBe(path);
});
