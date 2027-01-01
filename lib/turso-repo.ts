import { products as seedProducts, type Diamond } from "./demo-data";
import {
  type Appointment,
  type Enquiry,
  type Order,
  type PromoCode,
  type SavedConfiguration,
  type StoredProduct,
} from "./server-store";
import {
  ensureTursoSchema,
  isTursoEnabled,
  tursoBatch,
  tursoExec,
  tursoQuery,
} from "./turso-client";

const SEED_PROMOS: PromoCode[] = [
  {
    code: "MAHGIFT",
    type: "gift",
    value: 0,
    minSpend: 1500,
    description: "Complimentary 0.50ct Lab-Grown Diamond Stud Earrings with qualifying engagement ring orders.",
    giftLabel: "Complimentary 0.50ct Diamond Stud Earrings (£450 value)",
    active: true,
    createdAt: new Date().toISOString(),
  },
  {
    code: "MAISON10",
    type: "percentage",
    value: 10,
    minSpend: 500,
    description: "10% Private Client Privilege on qualifying fine jewellery and wedding bands.",
    active: true,
    createdAt: new Date().toISOString(),
  },
  {
    code: "PRIVATE250",
    type: "fixed",
    value: 250,
    minSpend: 2000,
    description: "£250 Atelier Credit towards your bespoke or engagement ring order.",
    active: true,
    createdAt: new Date().toISOString(),
  },
];

let tursoSeeded = false;

export async function ensureTursoSeeded(): Promise<void> {
  if (!isTursoEnabled() || tursoSeeded) return;
  await ensureTursoSchema();
  const now = new Date().toISOString();

  const [prodCountRows, promoCountRows] = await tursoBatch([
    { sql: "SELECT COUNT(*) as c FROM products" },
    { sql: "SELECT COUNT(*) as c FROM promo_codes" },
  ]);

  const prodCount = Number(prodCountRows?.rows?.[0]?.c || 0);
  if (prodCount === 0) {
    const stmts = seedProducts.map((p, idx) => {
      const quickship = idx % 3 === 0 ? 1 : 0;
      const stored: StoredProduct = { ...p, quickship: quickship === 1 };
      return {
        sql: `INSERT OR IGNORE INTO products (id, sku, name, category, style, collection, metal, price, stock_qty, status, quickship, badge, data_json, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          p.id,
          p.sku || p.id,
          p.name,
          p.category,
          p.style,
          p.collection || null,
          p.metal,
          p.price,
          p.stockQty ?? 5,
          p.status || "Active",
          quickship,
          p.badge || null,
          JSON.stringify(stored),
          now,
        ],
      };
    });
    // Batch in chunks of 25 for fast HTTP payload
    for (let i = 0; i < stmts.length; i += 25) {
      await tursoBatch(stmts.slice(i, i + 25));
    }
  }

  const promoCount = Number(promoCountRows?.rows?.[0]?.c || 0);
  if (promoCount === 0) {
    await tursoBatch(
      SEED_PROMOS.map((p) => ({
        sql: `INSERT OR IGNORE INTO promo_codes (code, type, value, min_spend, description, gift_label, active, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [p.code, p.type, p.value, p.minSpend, p.description, p.giftLabel || null, p.active ? 1 : 0, p.createdAt],
      }))
    );
  }

  tursoSeeded = true;
}

export const tursoRepo = {
  enabled: isTursoEnabled,

  // PRODUCTS
  async getProducts(): Promise<StoredProduct[]> {
    await ensureTursoSeeded();
    const rows = await tursoQuery("SELECT data_json FROM products ORDER BY rowid ASC");
    return rows.map((r) => JSON.parse(String(r.data_json)) as StoredProduct);
  },

  async upsertProduct(product: StoredProduct): Promise<StoredProduct> {
    await ensureTursoSeeded();
    await tursoExec(
      `INSERT INTO products (id, sku, name, category, style, collection, metal, price, stock_qty, status, quickship, badge, data_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         sku = excluded.sku, name = excluded.name, category = excluded.category, style = excluded.style,
         collection = excluded.collection, metal = excluded.metal, price = excluded.price,
         stock_qty = excluded.stock_qty, status = excluded.status, quickship = excluded.quickship,
         badge = excluded.badge, data_json = excluded.data_json, updated_at = excluded.updated_at`,
      [
        product.id,
        product.sku || product.id,
        product.name,
        product.category,
        product.style,
        product.collection || null,
        product.metal,
        product.price,
        product.stockQty ?? 5,
        product.status || "Active",
        product.quickship ? 1 : 0,
        product.badge || null,
        JSON.stringify(product),
        new Date().toISOString(),
      ]
    );
    return product;
  },

  async deleteProduct(id: string): Promise<boolean> {
    await ensureTursoSeeded();
    const changes = await tursoExec("DELETE FROM products WHERE id = ?", [id]);
    return changes > 0;
  },

  // DIAMONDS
  async syncDiamonds(list: Diamond[]): Promise<number> {
    await ensureTursoSeeded();
    const now = new Date().toISOString();
    const stmts = list.map((d) => {
      const enriched = { ...d, status: d.status || "available" };
      return {
        sql: `INSERT OR REPLACE INTO diamonds (id, type, shape, carat, colour, clarity, cut, price, status, reserved_until, data_json, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          d.id,
          d.type,
          d.shape,
          d.carat,
          d.colour,
          d.clarity,
          d.cut,
          d.price,
          enriched.status,
          enriched.reservedUntil || null,
          JSON.stringify(enriched),
          now,
        ],
      };
    });
    for (let i = 0; i < stmts.length; i += 25) {
      await tursoBatch(stmts.slice(i, i + 25));
    }
    return list.length;
  },

  // ORDERS
  async getOrders(): Promise<Order[]> {
    await ensureTursoSeeded();
    const rows = await tursoQuery("SELECT data_json FROM orders ORDER BY created_at DESC");
    return rows.map((r) => JSON.parse(String(r.data_json)) as Order);
  },

  async saveOrder(order: Order): Promise<Order> {
    await ensureTursoSeeded();
    await tursoExec(
      `INSERT OR REPLACE INTO orders (id, order_number, client_email, status, total, data_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [order.id, order.orderNumber, order.clientEmail, order.status, order.total, JSON.stringify(order), order.createdAt]
    );
    return order;
  },

  async updateOrderStatus(id: string, status: Order["status"]): Promise<Order | null> {
    await ensureTursoSeeded();
    const rows = await tursoQuery("SELECT data_json FROM orders WHERE id = ? OR order_number = ?", [id, id]);
    if (!rows[0]) return null;
    const order = JSON.parse(String(rows[0].data_json)) as Order;
    order.status = status;
    await tursoExec("UPDATE orders SET status = ?, data_json = ? WHERE id = ?", [status, JSON.stringify(order), order.id]);
    return order;
  },

  // APPOINTMENTS
  async getAppointments(date?: string): Promise<Appointment[]> {
    await ensureTursoSeeded();
    const rows = date
      ? await tursoQuery("SELECT data_json FROM appointments WHERE date = ? AND status != 'cancelled' ORDER BY created_at DESC", [date])
      : await tursoQuery("SELECT data_json FROM appointments ORDER BY created_at DESC");
    return rows.map((r) => JSON.parse(String(r.data_json)) as Appointment);
  },

  async saveAppointment(apt: Appointment): Promise<Appointment> {
    await ensureTursoSeeded();
    await tursoExec(
      `INSERT OR REPLACE INTO appointments (id, date, time_slot, salon, service_category, service_name, duration_minutes, status, data_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        apt.id,
        apt.date,
        apt.timeSlot,
        apt.salon || "mayfair",
        apt.serviceCategory || "Consultation",
        apt.serviceName || apt.consultationSubject,
        apt.durationMinutes || 60,
        apt.status,
        JSON.stringify(apt),
        apt.createdAt,
      ]
    );
    return apt;
  },

  // ENQUIRIES
  async getEnquiries(): Promise<Enquiry[]> {
    await ensureTursoSeeded();
    const rows = await tursoQuery("SELECT data_json FROM enquiries ORDER BY created_at DESC");
    return rows.map((r) => JSON.parse(String(r.data_json)) as Enquiry);
  },

  async saveEnquiry(enq: Enquiry): Promise<Enquiry> {
    await ensureTursoSeeded();
    await tursoExec(
      `INSERT OR REPLACE INTO enquiries (id, enquiry_ref, status, data_json, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [enq.id, enq.enquiryRef, enq.status, JSON.stringify(enq), enq.createdAt]
    );
    return enq;
  },

  // VAULT
  async getVaultItems(email?: string): Promise<SavedConfiguration[]> {
    await ensureTursoSeeded();
    const rows = email
      ? await tursoQuery("SELECT data_json FROM vault_items WHERE lower(client_email) = lower(?) ORDER BY saved_at DESC", [email])
      : await tursoQuery("SELECT data_json FROM vault_items ORDER BY saved_at DESC");
    return rows.map((r) => JSON.parse(String(r.data_json)) as SavedConfiguration);
  },

  async saveVaultItem(item: SavedConfiguration): Promise<SavedConfiguration> {
    await ensureTursoSeeded();
    await tursoExec(
      `INSERT OR REPLACE INTO vault_items (id, share_id, client_email, data_json, saved_at)
       VALUES (?, ?, ?, ?, ?)`,
      [item.id, item.shareId, item.clientEmail, JSON.stringify(item), item.savedAt]
    );
    return item;
  },

  async deleteVaultItem(id: string): Promise<void> {
    await ensureTursoSeeded();
    await tursoExec("DELETE FROM vault_items WHERE id = ?", [id]);
  },

  // PROMO CODES
  async getPromoCodes(): Promise<PromoCode[]> {
    await ensureTursoSeeded();
    const rows = await tursoQuery("SELECT * FROM promo_codes WHERE active = 1 ORDER BY created_at DESC");
    return rows.map((r) => ({
      code: String(r.code),
      type: String(r.type) as PromoCode["type"],
      value: Number(r.value),
      minSpend: Number(r.min_spend),
      description: String(r.description),
      giftLabel: r.gift_label ? String(r.gift_label) : undefined,
      active: Number(r.active) === 1,
      createdAt: String(r.created_at),
    }));
  },

  // NEWSLETTER
  async subscribeNewsletter(email: string): Promise<{ email: string; subscribedAt: string }> {
    await ensureTursoSeeded();
    const clean = email.trim().toLowerCase();
    const now = new Date().toISOString();
    await tursoExec("INSERT OR REPLACE INTO newsletter_subscribers (email, subscribed_at) VALUES (?, ?)", [clean, now]);
    return { email: clean, subscribedAt: now };
  },

  // WEBHOOKS
  async hasProcessedWebhook(eventId: string): Promise<boolean> {
    await ensureTursoSeeded();
    const rows = await tursoQuery("SELECT event_id FROM webhook_events WHERE event_id = ?", [eventId]);
    return rows.length > 0;
  },

  async recordWebhookEvent(eventId: string): Promise<void> {
    await ensureTursoSeeded();
    await tursoExec("INSERT OR IGNORE INTO webhook_events (event_id, processed_at) VALUES (?, ?)", [eventId, new Date().toISOString()]);
  },
};
