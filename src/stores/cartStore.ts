import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  addLineToShopifyCart,
  createShopifyCart,
  fetchCart,
  removeLineFromShopifyCart,
  updateCartDiscountCodes,
  updateShopifyCartLine,
  type CartSummary,
  type ShopifyProduct,
} from "@/lib/shopify";

export interface CartItem {
  lineId: string | null;
  product: ShopifyProduct;
  variantId: string;
  variantTitle: string;
  price: { amount: string; currencyCode: string };
  quantity: number;
  selectedOptions: Array<{ name: string; value: string }>;
}

interface CartStore {
  items: CartItem[];
  cartId: string | null;
  checkoutUrl: string | null;
  isLoading: boolean;
  isSyncing: boolean;
  isOpen: boolean;
  summary: CartSummary | null;
  setOpen: (open: boolean) => void;
  applyDiscount: (code: string) => Promise<{ ok: boolean; message: string }>;
  removeDiscount: (code: string) => Promise<void>;
  addItem: (item: Omit<CartItem, "lineId">) => Promise<boolean>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  clearCart: () => void;
  syncCart: () => Promise<void>;
  getCheckoutUrl: () => string | null;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      cartId: null,
      checkoutUrl: null,
      isLoading: false,
      isSyncing: false,
      isOpen: false,
      summary: null,
      setOpen: (open) => set({ isOpen: open }),

      applyDiscount: async (code) => {
        const { cartId, summary } = get();
        const clean = code.trim().toUpperCase();
        if (!cartId || !clean) return { ok: false, message: "Adicione itens antes de usar um cupom." };
        const existing = (summary?.discountCodes ?? []).map((d) => d.code);
        const result = await updateCartDiscountCodes(cartId, Array.from(new Set([...existing, clean])));
        if (!result.cart) return { ok: false, message: result.error ?? "Não foi possível aplicar o cupom." };
        set({ summary: result.cart });
        const applied = result.cart.discountCodes.find((d) => d.code.toUpperCase() === clean);
        if (!applied?.applicable) {
          // Keep invalid codes off the cart.
          const valid = result.cart.discountCodes.filter((d) => d.applicable).map((d) => d.code);
          const cleaned = await updateCartDiscountCodes(cartId, valid);
          if (cleaned.cart) set({ summary: cleaned.cart });
          return { ok: false, message: "Cupom inválido ou não aplicável a estes produtos." };
        }
        return { ok: true, message: `Cupom ${clean} aplicado!` };
      },

      removeDiscount: async (code) => {
        const { cartId, summary } = get();
        if (!cartId) return;
        const rest = (summary?.discountCodes ?? []).map((d) => d.code).filter((c) => c !== code);
        const result = await updateCartDiscountCodes(cartId, rest);
        if (result.cart) set({ summary: result.cart });
      },

      addItem: async (item) => {
        const { items, cartId, clearCart } = get();
        const existingItem = items.find((i) => i.variantId === item.variantId);
        set({ isLoading: true });
        try {
          if (!cartId) {
            const result = await createShopifyCart(item);
            if (!result) return false;
            set({
              cartId: result.cartId,
              checkoutUrl: result.checkoutUrl,
              items: [{ ...item, lineId: result.lineId }],
            });
            return true;
          }
          if (existingItem) {
            const newQuantity = existingItem.quantity + item.quantity;
            if (!existingItem.lineId) return false;
            const result = await updateShopifyCartLine(cartId, existingItem.lineId, newQuantity);
            if (result.success) {
              set({
                items: get().items.map((i) =>
                  i.variantId === item.variantId ? { ...i, quantity: newQuantity } : i,
                ),
              });
              return true;
            }
            if (result.cartNotFound) clearCart();
            return false;
          }
          const result = await addLineToShopifyCart(cartId, item);
          if (result.success) {
            set({ items: [...get().items, { ...item, lineId: result.lineId ?? null }] });
            return true;
          }
          if (result.cartNotFound) {
            // Cart expired: start a fresh one with this item.
            clearCart();
            return get().addItem(item);
          }
          return false;
        } catch (error) {
          console.error("Failed to add item:", error);
          return false;
        } finally {
          set({ isLoading: false });
          void get().syncCart(); // refresh totals and discounts from Shopify
        }
      },

      updateQuantity: async (variantId, quantity) => {
        if (quantity <= 0) {
          await get().removeItem(variantId);
          return;
        }
        const { items, cartId, clearCart } = get();
        const item = items.find((i) => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await updateShopifyCartLine(cartId, item.lineId, quantity);
          if (result.success) {
            set({
              items: get().items.map((i) => (i.variantId === variantId ? { ...i, quantity } : i)),
            });
          } else if (result.cartNotFound) {
            clearCart();
          }
        } catch (error) {
          console.error("Failed to update quantity:", error);
        } finally {
          set({ isLoading: false });
          void get().syncCart(); // refresh totals and discounts from Shopify
        }
      },

      removeItem: async (variantId) => {
        const { items, cartId, clearCart } = get();
        const item = items.find((i) => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await removeLineFromShopifyCart(cartId, item.lineId);
          if (result.success) {
            const newItems = get().items.filter((i) => i.variantId !== variantId);
            if (newItems.length === 0) clearCart();
            else set({ items: newItems });
          } else if (result.cartNotFound) {
            clearCart();
          }
        } catch (error) {
          console.error("Failed to remove item:", error);
        } finally {
          set({ isLoading: false });
          void get().syncCart(); // refresh totals and discounts from Shopify
        }
      },

      clearCart: () => set({ items: [], cartId: null, checkoutUrl: null, summary: null }),
      getCheckoutUrl: () => get().checkoutUrl,

      syncCart: async () => {
        const { cartId, isSyncing, clearCart } = get();
        if (!cartId || isSyncing) return;
        set({ isSyncing: true });
        try {
          const result = await fetchCart(cartId);
          if (!result) return;
          const cart = result.cart;
          if (!cart || cart.totalQuantity === 0) clearCart();
          else set({ summary: cart });
        } catch (error) {
          console.error("Failed to sync cart with Shopify:", error);
        } finally {
          set({ isSyncing: false });
        }
      },
    }),
    {
      name: "shopify-cart",
      storage: createJSONStorage(() => localStorage),
      // Rehydrated after mount (see useCartSync) so SSR and first client render match.
      skipHydration: true,
      partialize: (state) => ({
        items: state.items,
        cartId: state.cartId,
        checkoutUrl: state.checkoutUrl,
      }),
    },
  ),
);
