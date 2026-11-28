import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import * as F from './fixtures.js';

vi.mock('@/services/api.js', async (orig) => {
  const real = await orig();
  const ok = (data) => Promise.resolve({ data });
  const get = (u) => (u === '/catalog/menu' ? ok(F.menu) : u === '/collections' ? ok({ collections: [] }) : u === '/content/banners' ? ok({ banners: [] }) : ok({}));
  return { ...real, default: { get, post: () => ok({}), put: () => ok({}), patch: () => ok({}), delete: () => ok({}) } };
});

describe('Shop mega menu hover', () => {
  beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: true }); });
  afterEach(() => { vi.useRealTimers(); cleanup(); });

  it('stays open while the pointer moves from "Shop" onto the panel, closes after leaving it', async () => {
    const { default: Header } = await import('@/components/store/layout/Header.jsx');
    const { store } = await import('@/store/index.js');
    render(<Provider store={store}><MemoryRouter><Header /></MemoryRouter></Provider>);
    await act(async () => { await vi.advanceTimersByTimeAsync(50); });

    const shopWrap = screen.getByText('SHOP').closest('div.relative');
    fireEvent.mouseEnter(shopWrap);
    const panelLink = await screen.findByText('Cat Collars');           // menu is open
    const panel = panelLink.closest('div.absolute');

    fireEvent.mouseLeave(shopWrap);                                       // pointer leaves the button…
    await act(async () => { await vi.advanceTimersByTimeAsync(120); });   // …travels for 120 ms…
    fireEvent.mouseEnter(panel);                                          // …and reaches the panel
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });  // old bug: closed by now
    expect(screen.queryByText('Cat Collars')).toBeTruthy();

    fireEvent.mouseLeave(panel);                                          // leaving the panel closes it
    await act(async () => { await vi.advanceTimersByTimeAsync(400); });
    expect(screen.queryByText('Cat Collars')).toBeNull();
  });
});
