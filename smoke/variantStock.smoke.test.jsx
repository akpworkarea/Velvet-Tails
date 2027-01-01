import React from 'react';
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";

const del = vi.fn(async () => ({ data: { variants: [], productInventory: 10 } }));
const one = { id: 'v1', color: { name: 'Red' }, size: null, inventory: 4, isActive: true };
let list = [one];
vi.mock('@/services/api', () => ({
  default: { get: vi.fn(async () => ({ data: { variants: list, productInventory: 4 } })), delete: (...a) => del(...a), post: vi.fn(), put: vi.fn() },
  errMsg: (e) => String(e),
}));

const { default: VariantManager } = await import('@/components/admin/VariantManager');

describe("variant stock", () => {
  afterEach(cleanup);
  it('asks for the stock number before deleting the last variant', async () => {
    list = [one];
    const changed = vi.fn();
    render(<VariantManager productId="p1" stock={4} onInventoryChange={changed} />);
    fireEvent.click((await screen.findAllByRole('button', { name: /delete|remove/i }))[0]);
    const confirm = screen.getByRole('button', { name: 'Delete and save stock' });
    expect(confirm.disabled).toBe(true);
    fireEvent.change(screen.getByRole('spinbutton', { name: /How many/ }), { target: { value: '10' } });
    fireEvent.click(confirm);
    await vi.waitFor(() => expect(changed).toHaveBeenLastCalledWith(10, 0));
    expect(del).toHaveBeenCalledWith('/admin/products/p1/variants/v1', { data: { stock: 10 } });
  });

  it('warns before the first variant replaces the product stock', async () => {
    list = [];
    render(<VariantManager productId="p1" stock={25} />);
    fireEvent.click(await screen.findByRole("button", { name: "Add" }));
    expect(screen.getByText('Current stock 25 will be replaced by the total of the variants.')).toBeTruthy();
  });
});
