'use server';

import { currentUser } from '@clerk/nextjs/server';
import { startOrderCheckout, findShopCode, requestRestockAlert, type CheckoutResult } from '@/lib/shop';
import { getOrCreateMember } from '@/lib/members';
import type { CartLine, Fulfillment, ShopCode } from '@/lib/shop-types';

/** Anyone can check out; a signed-in member's order is linked to their account. */
export async function checkoutAction(cart: CartLine[], fulfillment: Fulfillment, code?: string | null): Promise<CheckoutResult> {
  try {
    const user = await currentUser().catch(() => null);
    const email = user?.emailAddresses[0]?.emailAddress ?? null;
    const member = user
      ? await getOrCreateMember({ id: user.id, email: email ?? '', fullName: user.fullName, avatarUrl: user.imageUrl })
      : null;
    return await startOrderCheckout({ cart, fulfillment, memberId: member?.id ?? null, email, code });
  } catch (err) {
    console.error('[shop] checkout failed:', err);
    return { ok: false, error: "We couldn't start checkout. Please try again in a moment." };
  }
}

export async function checkCodeAction(code: string): Promise<{ ok: true; code: ShopCode } | { ok: false; error: string }> {
  try {
    const found = await findShopCode(code);
    return found ? { ok: true, code: found } : { ok: false, error: "That code isn't valid." };
  } catch (err) {
    console.error('[shop] code check failed:', err);
    return { ok: false, error: "We couldn't check that code. Please try again." };
  }
}

export async function restockAction(variantId: string, email: string): Promise<{ ok: boolean; error?: string }> {
  try {
    return await requestRestockAlert(variantId, email);
  } catch (err) {
    console.error('[shop] restock request failed:', err);
    return { ok: false, error: 'Something went wrong. Please try again.' };
  }
}
