import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const line = (id, title) => ({ _id: id, title, productCode: id, isActive: true, inventory: 7, hasVariants: false, variants: [] });
const post = vi.fn(async () => ({ data: { summary: 'ok', errors: [] } }));
const get = vi.fn(async (_u, { params }) => ({ data: { items: params.q ? [line('b', 'Bone')] : [line('a', 'Apple toy')], counts: { all: 2, low: 0, out: 0 }, page: 1, totalPages: 1 } }));
vi.mock('@/services/api', () => ({ default: { get: (...a) => get(...a), post: (...a) => post(...a) }, errMsg: (e) => String(e) }));

const { default: AdminInventory } = await import('@/components/admin/AdminInventory');

describe('inventory', () => {
  afterEach(cleanup);
  it('searches the server and keeps typed stock until Save all', async () => {
    render(<MemoryRouter><AdminInventory /></MemoryRouter>);
    fireEvent.change(await screen.findByRole('spinbutton', { name: 'New stock for Apple toy' }), { target: { value: '3' } });
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search all products' }), { target: { value: 'bone' } });
    fireEvent.change(await screen.findByRole('spinbutton', { name: 'New stock for Bone' }), { target: { value: '9' } });
    expect(get.mock.calls.at(-1)[1].params.q).toBe('bone');
    fireEvent.click(screen.getByRole('button', { name: 'Save all' }));
    await vi.waitFor(() => expect(post).toHaveBeenCalled());
    expect(post.mock.calls[0][1].updates).toEqual([{ id: 'a', inventory: 3 }, { id: 'b', inventory: 9 }]);
  });
});
