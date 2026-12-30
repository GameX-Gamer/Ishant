import { CONFIG } from '../config.js';

const STORAGE_KEY = 'ishant_exe_shop_v1';

/**
 * Pure local-session cart & Ishant Coins (IC) state store.
 * Single-device only — no backend, no database.
 */
class CartStore {
  constructor() {
    this.items = new Map(); // productId -> qty
    this.locked = false;
    this.order = null;
    this.listeners = new Set();
    this.restore();
  }

  get products() {
    return CONFIG.shop.products;
  }

  get startingBalance() {
    return CONFIG.shop.startingBalance;
  }

  getProduct(id) {
    return this.products.find((p) => p.id === id) || null;
  }

  getQty(id) {
    return this.items.get(id) || 0;
  }

  getTotalItems() {
    let total = 0;
    this.items.forEach((qty) => (total += qty));
    return total;
  }

  getTotalCost() {
    let total = 0;
    this.items.forEach((qty, id) => {
      const p = this.getProduct(id);
      if (p) total += p.price * qty;
    });
    return total;
  }

  getRemainingBalance() {
    return this.startingBalance - this.getTotalCost();
  }

  hasProduct(id) {
    return this.getQty(id) > 0;
  }

  /**
   * Adds a product if allowed by lock state, stock, and remaining balance.
   * Returns { ok, reason, product }
   */
  add(id) {
    if (this.locked) {
      return { ok: false, reason: 'Order already locked bhai. No edits now.' };
    }
    const product = this.getProduct(id);
    if (!product) {
      return { ok: false, reason: 'Product not found.' };
    }
    if (product.soldOut) {
      return { ok: false, reason: `${product.name} is out of stock.` };
    }
    const current = this.getQty(id);
    if (current >= product.stock) {
      return { ok: false, reason: `Only ${product.stock} in stock! Already in your bag.` };
    }
    if (product.price > this.getRemainingBalance()) {
      return {
        ok: false,
        reason: `Insufficient balance! Need ${product.price} IC, only ${this.getRemainingBalance()} IC left.`
      };
    }

    this.items.set(id, current + 1);
    this.persist();
    this.emit();
    return { ok: true, product };
  }

  remove(id) {
    if (this.locked) {
      return { ok: false, reason: 'Order is locked.' };
    }
    const current = this.getQty(id);
    if (current <= 0) return { ok: false, reason: 'Item not in bag.' };
    if (current === 1) this.items.delete(id);
    else this.items.set(id, current - 1);
    this.persist();
    this.emit();
    return { ok: true };
  }

  getLineItems() {
    const lines = [];
    this.items.forEach((qty, id) => {
      const product = this.getProduct(id);
      if (product) {
        lines.push({
          id: product.id,
          name: product.name,
          price: product.price,
          qty,
          subtotal: product.price * qty,
          type: product.type
        });
      }
    });
    return lines;
  }

  /**
   * Confirms and locks the current order, generating a unique Order ID.
   */
  confirmOrder() {
    if (this.locked && this.order) {
      return { ok: false, order: this.order, reason: 'Order already confirmed.' };
    }
    const lines = this.getLineItems();
    if (lines.length === 0) {
      return { ok: false, reason: 'Cart is empty! Pick at least one gift first.' };
    }
    const rand = Math.floor(1000 + Math.random() * 9000);
    const totalSpent = this.getTotalCost();
    this.order = {
      orderId: `GX-2026-${rand}`,
      customer: CONFIG.meta.recipient,
      paymentMethod: CONFIG.shop.currencyName,
      items: lines,
      totalSpent,
      remainingBalance: this.startingBalance - totalSpent,
      confirmedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    this.locked = true;
    this.persist();
    this.emit();
    return { ok: true, order: this.order };
  }

  reset() {
    this.items.clear();
    this.locked = false;
    this.order = null;
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    this.emit();
  }

  persist() {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          items: Array.from(this.items.entries()),
          locked: this.locked,
          order: this.order
        })
      );
    } catch {
      // ignore storage errors
    }
  }

  restore() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Array.isArray(data.items)) {
        this.items = new Map(
          data.items.filter(([id, qty]) => {
            const p = this.getProduct(id);
            return p && !p.soldOut && Number.isInteger(qty) && qty > 0 && qty <= p.stock;
          })
        );
      }
      if (data.locked && data.order) {
        this.locked = true;
        this.order = data.order;
      }
    } catch {
      // ignore corrupted session
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.listeners.forEach((fn) => fn(this));
  }
}

export const cart = new CartStore();
