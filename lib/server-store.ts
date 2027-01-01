import { diamonds as seedDiamonds, products as seedProducts, type Diamond, type Product } from "./demo-data";
import { getSqliteDb } from "./sqlite-db";

export type SalonLocation = "mayfair" | "hatton-garden" | "virtual";

export type ServiceCategory = "Consultation" | "Collection" | "Aftercare";

export type Appointment = {
  id: string;
  salon?: SalonLocation;
  salonName?: string;
  salonAddress?: string;
  serviceCategory?: ServiceCategory;
  serviceName?: string;
  durationMinutes?: number;
  consultationType: "In Person" | "Online Consultation" | string;
  consultationSubject: string;
  date: string;
  timeSlot: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  ringSize?: string;
  notes?: string;
  meetingLink?: string;
  status: "confirmed" | "completed" | "rescheduled" | "cancelled";
  createdAt: string;
};

export type OrderItem = {
  productId: string;
  productName: string;
  category: string;
  metal: string;
  size?: string;
  bandStyle?: string;
  hiddenDiamondOption?: "none" | "bezel" | "bridge";
  diamondId?: string;
  diamondCarat?: number;
  diamondShape?: string;
  diamondCert?: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  orderNumber: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  deliveryType: "insured-courier" | "salon-collection";
  salonLocation?: SalonLocation;
  shippingAddress?: {
    line1: string;
    city: string;
    postcode: string;
    country: string;
  };
  packaging: {
    signatureBox: boolean;
    waxSealedDossier: boolean;
    calligraphyGiftCard?: string;
  };
  paymentMethod: "card" | "apple-pay" | "bank-wire";
  promoCode?: string;
  discountAmount?: number;
  complimentaryGift?: string;
  subtotal: number;
  vat: number;
  total: number;
  status: "confirmed" | "in-atelier" | "hallmarked" | "dispatched" | "ready-in-salon";
  trackingCode: string;
  items: OrderItem[];
  createdAt: string;
};

export type SavedConfiguration = {
  id: string;
  clientEmail: string;
  title: string;
  product: Product;
  selectedMetal: string;
  selectedSize: string;
  diamond?: Diamond;
  totalPrice: number;
  notes?: string;
  shareId: string;
  savedAt: string;
};

export type BespokeMilestone = {
  step: number;
  title: string;
  subtitle: string;
  status: "completed" | "active" | "upcoming";
  dateCompleted?: string;
  artisanNote?: string;
};

export type BespokeCommission = {
  id: string;
  commissionRef: string;
  clientName: string;
  clientEmail: string;
  pieceTitle: string;
  leadAtelier: string;
  masterGoldsmith: string;
  estimatedCompletion: string;
  currentMilestone: number;
  milestones: BespokeMilestone[];
  createdAt: string;
};

export type Enquiry = {
  id: string;
  enquiryRef: string;
  fullName: string;
  email: string;
  phone?: string;
  interest?: string;
  message: string;
  status: "received" | "reviewed" | "archived";
  createdAt: string;
};

export type PromoCode = {
  code: string;
  type: "percentage" | "fixed" | "gift";
  value: number;
  minSpend: number;
  description: string;
  giftLabel?: string;
  active: boolean;
  createdAt: string;
};

export type StoredProduct = Product & {
  quickship?: boolean;
};

const initialEnquiries: Enquiry[] = [
  {
    id: "ENQ-101",
    enquiryRef: "MAH-ENQ-2026-4821",
    fullName: "Lady Genevieve Sterling",
    email: "genevieve.sterling@example.com",
    phone: "+44 7700 900543",
    interest: "MAH Bespoke",
    message: "Inquiring about creating a bespoke platinum octagonal halo mounting for an heirloom emerald-cut diamond.",
    status: "received",
    createdAt: new Date().toISOString(),
  },
];

const initialAppointments: Appointment[] = [
  {
    id: "MAH-APT-2026-8012",
    salon: "mayfair",
    serviceCategory: "Consultation",
    serviceName: "Engagement Ring Consultation",
    durationMinutes: 60,
    consultationType: "In Person",
    consultationSubject: "Engagement Rings",
    salonName: "MAH Flagship Salon, Mayfair",
    salonAddress: "14 New Bond Street, Mayfair, London W1S",
    date: "2026-09-18",
    timeSlot: "14:00",
    clientName: "Eleanor Vance",
    clientEmail: "eleanor.vance@example.com",
    clientPhone: "+44 7700 900123",
    ringSize: "L",
    notes: "Interested in pairing the Aurora Solitaire with a 1.50ct Round GIA diamond.",
    status: "confirmed",
    createdAt: new Date().toISOString(),
  },
];

const initialOrders: Order[] = [
  {
    id: "ORD-901",
    orderNumber: "MAH-2026-7814",
    clientName: "Harrison Croft",
    clientEmail: "harrison.croft@example.com",
    clientPhone: "+44 7700 900456",
    deliveryType: "salon-collection",
    salonLocation: "mayfair",
    packaging: {
      signatureBox: true,
      waxSealedDossier: true,
      calligraphyGiftCard: "For our next chapter together.",
    },
    paymentMethod: "card",
    subtotal: 7850,
    vat: 0,
    total: 7850,
    status: "in-atelier",
    trackingCode: "GB-MAH-992144",
    items: [
      {
        productId: "ER-001",
        productName: "The Aster Solitaire",
        category: "engagement",
        metal: "Platinum",
        size: "M",
        diamondId: "DIA-001",
        diamondCarat: 1.02,
        diamondShape: "Round",
        diamondCert: "GIA",
        price: 7850,
        quantity: 1,
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

const initialVault: SavedConfiguration[] = [
  {
    id: "CFG-101",
    clientEmail: "client@mah.luxury",
    title: "Aurora Solitaire in Solid Platinum with 1.50ct Oval",
    product: seedProducts[0],
    selectedMetal: "Platinum",
    selectedSize: "L",
    diamond: seedDiamonds.find((d) => d.shape === "Oval"),
    totalPrice: 1950 + (seedDiamonds.find((d) => d.shape === "Oval")?.price || 5600),
    notes: "Considered for London autumn anniversary.",
    shareId: "vlt-ast-oval-92",
    savedAt: new Date().toISOString(),
  },
];

const initialBespokeCommissions: BespokeCommission[] = [
  {
    id: "BSP-301",
    commissionRef: "MAH-ROYAL-742",
    clientName: "Lady Genevieve Sterling",
    clientEmail: "client@mah.luxury",
    pieceTitle: "The Imperial Cartouche Solitaire with Tapered Baguettes",
    leadAtelier: "London Mayfair & Hatton Garden Atelier",
    masterGoldsmith: "Master Artisan Robert Saint-Clair",
    estimatedCompletion: "24 October 2026",
    currentMilestone: 3,
    milestones: [
      {
        step: 1,
        title: "Initial Salon Consultation & Gouache Sketches",
        subtitle: "Hand-rendered artwork exploring royal cut-corner octagonal motifs.",
        status: "completed",
        dateCompleted: "02 September 2026",
        artisanNote: "Gouache paintings approved with 2.20ct D-Flawless centre diamond pairing.",
      },
      {
        step: 2,
        title: "3D Computer-Aided Design & Wax Carving",
        subtitle: "Micro-tolerance digital sculpting and lost-wax investment model.",
        status: "completed",
        dateCompleted: "08 September 2026",
        artisanNote: "Claw tolerances refined to 0.45mm for maximal diamond light transmission.",
      },
      {
        step: 3,
        title: "950 Platinum Casting & Master Claw Setting",
        subtitle: "Bench casting in solid platinum followed by microscopic pavé bead setting.",
        status: "active",
        artisanNote: "Platinum ring mount cast successfully; centre stone collet undergoing microscope setting.",
      },
      {
        step: 4,
        title: "London Assay Office British Hallmarking & Certification",
        subtitle: "Official British hallmark applied alongside the authentic MAH cartouche mark.",
        status: "upcoming",
      },
      {
        step: 5,
        title: "Final High Polish & Signature Presentation",
        subtitle: "Encased in midnight-blue velvet box with wax-sealed authenticity dossier.",
        status: "upcoming",
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
];

const initialPromoCodes: PromoCode[] = [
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

// Fallback in-memory mirror if SQLite is unavailable
const memStore = {
  products: seedProducts.map((p, idx) => ({ ...p, quickship: idx % 3 === 0 })) as StoredProduct[],
  enquiries: [...initialEnquiries],
  appointments: [...initialAppointments],
  orders: [...initialOrders],
  vault: [...initialVault],
  bespoke: [...initialBespokeCommissions],
  diamonds: [...seedDiamonds],
  promoCodes: [...initialPromoCodes],
  newsletter: new Set<string>(),
  processedWebhookEvents: new Set<string>(),
};

let seeded = false;

function ensureSeeded() {
  if (seeded) return;
  seeded = true;
  const db = getSqliteDb();
  if (!db) return;

  const now = new Date().toISOString();

  const prodCount = (db.prepare("SELECT COUNT(*) as c FROM products").get()?.c as number) || 0;
  if (prodCount === 0) {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO products (id, sku, name, category, style, collection, metal, price, stock_qty, status, quickship, badge, data_json, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    seedProducts.forEach((p, idx) => {
      const quickship = idx % 3 === 0 ? 1 : 0;
      const stored: StoredProduct = { ...p, quickship: quickship === 1 };
      stmt.run(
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
        now
      );
    });
  }

  const diaCount = (db.prepare("SELECT COUNT(*) as c FROM diamonds").get()?.c as number) || 0;
  if (diaCount === 0) {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO diamonds (id, type, shape, carat, colour, clarity, cut, price, status, reserved_until, data_json, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    seedDiamonds.forEach((d) => {
      const enriched: Diamond = { ...d, status: d.status || "available" };
      stmt.run(
        d.id,
        d.type,
        d.shape,
        d.carat,
        d.colour,
        d.clarity,
        d.cut,
        d.price,
        enriched.status || "available",
        enriched.reservedUntil || null,
        JSON.stringify(enriched),
        now
      );
    });
  }

  const ordCount = (db.prepare("SELECT COUNT(*) as c FROM orders").get()?.c as number) || 0;
  if (ordCount === 0) {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO orders (id, order_number, client_email, status, total, data_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    initialOrders.forEach((o) => {
      stmt.run(o.id, o.orderNumber, o.clientEmail, o.status, o.total, JSON.stringify(o), o.createdAt);
    });
  }

  const aptCount = (db.prepare("SELECT COUNT(*) as c FROM appointments").get()?.c as number) || 0;
  if (aptCount === 0) {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO appointments (id, date, time_slot, salon, service_category, service_name, duration_minutes, status, data_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    initialAppointments.forEach((a) => {
      stmt.run(
        a.id,
        a.date,
        a.timeSlot,
        a.salon || "mayfair",
        a.serviceCategory || "Consultation",
        a.serviceName || a.consultationSubject,
        a.durationMinutes || 60,
        a.status,
        JSON.stringify(a),
        a.createdAt
      );
    });
  }

  const enqCount = (db.prepare("SELECT COUNT(*) as c FROM enquiries").get()?.c as number) || 0;
  if (enqCount === 0) {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO enquiries (id, enquiry_ref, status, data_json, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    initialEnquiries.forEach((e) => {
      stmt.run(e.id, e.enquiryRef, e.status, JSON.stringify(e), e.createdAt);
    });
  }

  const vltCount = (db.prepare("SELECT COUNT(*) as c FROM vault_items").get()?.c as number) || 0;
  if (vltCount === 0) {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO vault_items (id, share_id, client_email, data_json, saved_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    initialVault.forEach((v) => {
      stmt.run(v.id, v.shareId, v.clientEmail, JSON.stringify(v), v.savedAt);
    });
  }

  const bspCount = (db.prepare("SELECT COUNT(*) as c FROM bespoke_commissions").get()?.c as number) || 0;
  if (bspCount === 0) {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO bespoke_commissions (id, commission_ref, client_email, data_json, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    initialBespokeCommissions.forEach((b) => {
      stmt.run(b.id, b.commissionRef, b.clientEmail, JSON.stringify(b), b.createdAt);
    });
  }

  const promoCount = (db.prepare("SELECT COUNT(*) as c FROM promo_codes").get()?.c as number) || 0;
  if (promoCount === 0) {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO promo_codes (code, type, value, min_spend, description, gift_label, active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    initialPromoCodes.forEach((p) => {
      stmt.run(p.code, p.type, p.value, p.minSpend, p.description, p.giftLabel || null, p.active ? 1 : 0, p.createdAt);
    });
  }
}

function cleanupExpiredReservations() {
  ensureSeeded();
  const now = new Date().toISOString();
  const db = getSqliteDb();
  if (db) {
    const rows = db
      .prepare("SELECT id, data_json FROM diamonds WHERE status = 'reserved' AND reserved_until IS NOT NULL AND reserved_until < ?")
      .all(now);
    for (const row of rows) {
      const d = JSON.parse(String(row.data_json)) as Diamond;
      d.status = "available";
      d.reservedUntil = undefined;
      db.prepare("UPDATE diamonds SET status = 'available', reserved_until = NULL, data_json = ?, updated_at = ? WHERE id = ?")
        .run(JSON.stringify(d), now, String(row.id));
    }
    return;
  }
  for (const diamond of memStore.diamonds) {
    if (diamond.status === "reserved" && diamond.reservedUntil && diamond.reservedUntil < now) {
      diamond.status = "available";
      diamond.reservedUntil = undefined;
    }
  }
}

const ALL_STANDARD_SLOTS = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

// Pricing surcharges matching Queensmith configurator rules
export const HIDDEN_DIAMOND_SURCHARGE = 500;
export const TWO_TONE_METAL_SURCHARGE = 150;
export const PAVE_BAND_SURCHARGE = 350;

export const serverStore = {
  // ==========================================
  // PRODUCTS CRUD (Persistent SQLite)
  // ==========================================
  getProducts: (filters?: {
    category?: string;
    style?: string;
    metal?: string;
    shape?: string;
    quickship?: boolean;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    sort?: string;
  }): StoredProduct[] => {
    ensureSeeded();
    const db = getSqliteDb();
    let list: StoredProduct[] = db
      ? db.prepare("SELECT data_json FROM products ORDER BY rowid ASC").all().map((r) => JSON.parse(String(r.data_json)) as StoredProduct)
      : [...memStore.products];

    if (filters?.category && filters.category !== "all") {
      list = list.filter((p) => p.category.toLowerCase() === filters.category!.toLowerCase());
    }
    if (filters?.style && filters.style !== "all") {
      list = list.filter((p) => p.style.toLowerCase().includes(filters.style!.toLowerCase()));
    }
    if (filters?.metal && filters.metal !== "all") {
      list = list.filter(
        (p) =>
          p.metal.toLowerCase().includes(filters.metal!.toLowerCase()) ||
          p.availableMetals?.some((m) => m.toLowerCase().includes(filters.metal!.toLowerCase()))
      );
    }
    if (filters?.shape && filters.shape !== "all") {
      list = list.filter(
        (p) =>
          !p.compatibleShapes ||
          p.compatibleShapes.some((s) => s.toLowerCase() === filters.shape!.toLowerCase())
      );
    }
    if (filters?.quickship) {
      list = list.filter((p) => Boolean(p.quickship));
    }
    if (typeof filters?.minPrice === "number") {
      list = list.filter((p) => p.price >= filters.minPrice!);
    }
    if (typeof filters?.maxPrice === "number") {
      list = list.filter((p) => p.price <= filters.maxPrice!);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.style.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.collection && p.collection.toLowerCase().includes(q)) ||
          (p.sku && p.sku.toLowerCase().includes(q))
      );
    }

    if (filters?.sort === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (filters?.sort === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  },

  getProductById: (id: string): StoredProduct | undefined => {
    ensureSeeded();
    const db = getSqliteDb();
    if (db) {
      const row = db.prepare("SELECT data_json FROM products WHERE id = ? OR sku = ?").get(id, id);
      return row ? (JSON.parse(String(row.data_json)) as StoredProduct) : undefined;
    }
    return memStore.products.find((p) => p.id === id || p.sku === id);
  },

  upsertProduct: (product: StoredProduct): StoredProduct => {
    ensureSeeded();
    const now = new Date().toISOString();
    const db = getSqliteDb();
    if (db) {
      db.prepare(`
        INSERT INTO products (id, sku, name, category, style, collection, metal, price, stock_qty, status, quickship, badge, data_json, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          sku = excluded.sku,
          name = excluded.name,
          category = excluded.category,
          style = excluded.style,
          collection = excluded.collection,
          metal = excluded.metal,
          price = excluded.price,
          stock_qty = excluded.stock_qty,
          status = excluded.status,
          quickship = excluded.quickship,
          badge = excluded.badge,
          data_json = excluded.data_json,
          updated_at = excluded.updated_at
      `).run(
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
        now
      );
      return product;
    }
    const idx = memStore.products.findIndex((p) => p.id === product.id);
    if (idx >= 0) memStore.products[idx] = product;
    else memStore.products.unshift(product);
    return product;
  },

  deleteProduct: (id: string): boolean => {
    ensureSeeded();
    const db = getSqliteDb();
    if (db) {
      const res = db.prepare("DELETE FROM products WHERE id = ?").run(id);
      return res.changes > 0;
    }
    const before = memStore.products.length;
    memStore.products = memStore.products.filter((p) => p.id !== id);
    return memStore.products.length < before;
  },

  // ==========================================
  // ENQUIRIES
  // ==========================================
  getEnquiries: (): Enquiry[] => {
    ensureSeeded();
    const db = getSqliteDb();
    if (db) {
      return db.prepare("SELECT data_json FROM enquiries ORDER BY created_at DESC").all().map((r) => JSON.parse(String(r.data_json)) as Enquiry);
    }
    return memStore.enquiries;
  },

  getEnquiryByRef: (ref: string) => serverStore.getEnquiries().find((e) => e.enquiryRef.toLowerCase() === ref.toLowerCase()),

  addEnquiry: (data: { fullName: string; email: string; phone?: string; interest?: string; message: string }): Enquiry => {
    ensureSeeded();
    const enquiryRef = `MAH-ENQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newEnquiry: Enquiry = {
      id: `ENQ-${Math.floor(1000 + Math.random() * 9000)}`,
      enquiryRef,
      fullName: data.fullName.trim(),
      email: data.email.trim(),
      phone: data.phone?.trim() || undefined,
      interest: data.interest?.trim() || "General Enquiry",
      message: data.message.trim(),
      status: "received",
      createdAt: new Date().toISOString(),
    };
    const db = getSqliteDb();
    if (db) {
      db.prepare("INSERT INTO enquiries (id, enquiry_ref, status, data_json, created_at) VALUES (?, ?, ?, ?, ?)")
        .run(newEnquiry.id, newEnquiry.enquiryRef, newEnquiry.status, JSON.stringify(newEnquiry), newEnquiry.createdAt);
    } else {
      memStore.enquiries.unshift(newEnquiry);
    }
    return newEnquiry;
  },

  updateEnquiryStatus: (id: string, status: Enquiry["status"]): Enquiry | null => {
    ensureSeeded();
    const db = getSqliteDb();
    if (db) {
      const row = db.prepare("SELECT data_json FROM enquiries WHERE id = ? OR enquiry_ref = ?").get(id, id);
      if (!row) return null;
      const enq = JSON.parse(String(row.data_json)) as Enquiry;
      enq.status = status;
      db.prepare("UPDATE enquiries SET status = ?, data_json = ? WHERE id = ?").run(status, JSON.stringify(enq), enq.id);
      return enq;
    }
    const found = memStore.enquiries.find((e) => e.id === id || e.enquiryRef === id);
    if (!found) return null;
    found.status = status;
    return found;
  },

  // ==========================================
  // APPOINTMENTS (4-Step Queensmith Flow)
  // ==========================================
  getAppointments: (date?: string): Appointment[] => {
    ensureSeeded();
    const db = getSqliteDb();
    const all: Appointment[] = db
      ? db.prepare("SELECT data_json FROM appointments ORDER BY created_at DESC").all().map((r) => JSON.parse(String(r.data_json)) as Appointment)
      : memStore.appointments;
    if (date) {
      return all.filter((a) => a.date === date && a.status !== "cancelled");
    }
    return all;
  },

  getAppointmentById: (id: string) => serverStore.getAppointments().find((a) => a.id === id),

  isSlotAvailable: (date: string, timeSlot: string, salon?: string): boolean => {
    const booked = serverStore.getAppointments(date).some(
      (a) => a.timeSlot === timeSlot && (!salon || !a.salon || a.salon === salon)
    );
    return !booked;
  },

  getAvailableSlots: (date: string, customSlots?: string[], salon?: string): string[] => {
    const baseSlots = customSlots || ALL_STANDARD_SLOTS;
    const booked = new Set(
      serverStore
        .getAppointments(date)
        .filter((a) => !salon || !a.salon || a.salon === salon)
        .map((a) => a.timeSlot)
    );
    return baseSlots.filter((slot) => !booked.has(slot));
  },

  addAppointment: (data: Omit<Appointment, "id" | "createdAt" | "status">): Appointment => {
    ensureSeeded();
    const aptRef = `MAH-APT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const isOnline =
      data.salon === "virtual" ||
      data.consultationType.toLowerCase().includes("online") ||
      data.consultationType.toLowerCase().includes("virtual");
    const meetingLink = isOnline
      ? `https://concierge.mahdiamonds.co.uk/v/${Math.random().toString(36).substring(2, 9)}`
      : undefined;

    const newAppointment: Appointment = {
      ...data,
      id: aptRef,
      meetingLink,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    const db = getSqliteDb();
    if (db) {
      db.prepare(`
        INSERT INTO appointments (id, date, time_slot, salon, service_category, service_name, duration_minutes, status, data_json, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        newAppointment.id,
        newAppointment.date,
        newAppointment.timeSlot,
        newAppointment.salon || (isOnline ? "virtual" : "mayfair"),
        newAppointment.serviceCategory || "Consultation",
        newAppointment.serviceName || newAppointment.consultationSubject,
        newAppointment.durationMinutes || 60,
        newAppointment.status,
        JSON.stringify(newAppointment),
        newAppointment.createdAt
      );
    } else {
      memStore.appointments.unshift(newAppointment);
    }
    return newAppointment;
  },

  updateAppointmentStatus: (id: string, status: Appointment["status"], newDate?: string, newTime?: string): Appointment | null => {
    ensureSeeded();
    const db = getSqliteDb();
    if (db) {
      const row = db.prepare("SELECT data_json FROM appointments WHERE id = ?").get(id);
      if (!row) return null;
      const apt = JSON.parse(String(row.data_json)) as Appointment;
      apt.status = status;
      if (newDate) apt.date = newDate;
      if (newTime) apt.timeSlot = newTime;
      db.prepare("UPDATE appointments SET status = ?, date = ?, time_slot = ?, data_json = ? WHERE id = ?")
        .run(apt.status, apt.date, apt.timeSlot, JSON.stringify(apt), apt.id);
      return apt;
    }
    const appointment = memStore.appointments.find((a) => a.id === id);
    if (!appointment) return null;
    appointment.status = status;
    if (newDate) appointment.date = newDate;
    if (newTime) appointment.timeSlot = newTime;
    return appointment;
  },

  // ==========================================
  // ORDERS
  // ==========================================
  getOrders: (): Order[] => {
    ensureSeeded();
    const db = getSqliteDb();
    if (db) {
      return db.prepare("SELECT data_json FROM orders ORDER BY created_at DESC").all().map((r) => JSON.parse(String(r.data_json)) as Order);
    }
    return memStore.orders;
  },

  getOrderById: (id: string) => serverStore.getOrders().find((o) => o.id === id || o.orderNumber === id),

  addOrder: (data: Omit<Order, "id" | "orderNumber" | "createdAt" | "status" | "trackingCode">): Order => {
    ensureSeeded();
    const orderNumber = `MAH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      ...data,
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      orderNumber,
      trackingCode: `GB-MAH-${Math.floor(100000 + Math.random() * 900000)}`,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    if (data.items && Array.isArray(data.items)) {
      for (const item of data.items) {
        if (item.diamondId) {
          serverStore.markDiamondSold(item.diamondId, newOrder.orderNumber);
        }
      }
    }

    const db = getSqliteDb();
    if (db) {
      db.prepare("INSERT INTO orders (id, order_number, client_email, status, total, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .run(newOrder.id, newOrder.orderNumber, newOrder.clientEmail, newOrder.status, newOrder.total, JSON.stringify(newOrder), newOrder.createdAt);
    } else {
      memStore.orders.unshift(newOrder);
    }
    return newOrder;
  },

  updateOrderStatus: (id: string, status: Order["status"]): Order | null => {
    ensureSeeded();
    const db = getSqliteDb();
    if (db) {
      const row = db.prepare("SELECT data_json FROM orders WHERE id = ? OR order_number = ?").get(id, id);
      if (!row) return null;
      const order = JSON.parse(String(row.data_json)) as Order;
      order.status = status;
      db.prepare("UPDATE orders SET status = ?, data_json = ? WHERE id = ?").run(status, JSON.stringify(order), order.id);
      return order;
    }
    const order = memStore.orders.find((o) => o.id === id || o.orderNumber === id);
    if (!order) return null;
    order.status = status;
    return order;
  },

  // ==========================================
  // VAULT
  // ==========================================
  getVaultItems: (email?: string): SavedConfiguration[] => {
    ensureSeeded();
    const db = getSqliteDb();
    const all: SavedConfiguration[] = db
      ? db.prepare("SELECT data_json FROM vault_items ORDER BY saved_at DESC").all().map((r) => JSON.parse(String(r.data_json)) as SavedConfiguration)
      : memStore.vault;
    if (!email) return all;
    return all.filter((v) => v.clientEmail.toLowerCase() === email.toLowerCase());
  },

  getVaultItemByShareId: (shareId: string) => serverStore.getVaultItems().find((v) => v.shareId === shareId),

  addVaultItem: (data: Omit<SavedConfiguration, "id" | "shareId" | "savedAt">): SavedConfiguration => {
    ensureSeeded();
    const shareId = `vlt-${Math.random().toString(36).substring(2, 9)}`;
    const newItem: SavedConfiguration = {
      ...data,
      id: `CFG-${Math.floor(100 + Math.random() * 900)}`,
      shareId,
      savedAt: new Date().toISOString(),
    };
    const db = getSqliteDb();
    if (db) {
      db.prepare("INSERT INTO vault_items (id, share_id, client_email, data_json, saved_at) VALUES (?, ?, ?, ?, ?)")
        .run(newItem.id, newItem.shareId, newItem.clientEmail, JSON.stringify(newItem), newItem.savedAt);
    } else {
      memStore.vault.unshift(newItem);
    }
    return newItem;
  },

  removeVaultItem: (id: string): boolean => {
    ensureSeeded();
    const db = getSqliteDb();
    if (db) {
      db.prepare("DELETE FROM vault_items WHERE id = ?").run(id);
      return true;
    }
    memStore.vault = memStore.vault.filter((v) => v.id !== id);
    return true;
  },

  // ==========================================
  // BESPOKE COMMISSIONS
  // ==========================================
  getBespokeCommissions: (email?: string): BespokeCommission[] => {
    ensureSeeded();
    const db = getSqliteDb();
    const all: BespokeCommission[] = db
      ? db.prepare("SELECT data_json FROM bespoke_commissions ORDER BY created_at DESC").all().map((r) => JSON.parse(String(r.data_json)) as BespokeCommission)
      : memStore.bespoke;
    if (!email) return all;
    return all.filter((b) => b.clientEmail.toLowerCase() === email.toLowerCase());
  },

  getBespokeByRef: (ref: string) => serverStore.getBespokeCommissions().find((b) => b.commissionRef.toLowerCase() === ref.toLowerCase()),

  // ==========================================
  // PROMO CODES & NEWSLETTER
  // ==========================================
  getPromoCodes: (): PromoCode[] => {
    ensureSeeded();
    const db = getSqliteDb();
    if (db) {
      return db.prepare("SELECT * FROM promo_codes ORDER BY created_at DESC").all().map((r) => ({
        code: String(r.code),
        type: String(r.type) as PromoCode["type"],
        value: Number(r.value),
        minSpend: Number(r.min_spend),
        description: String(r.description),
        giftLabel: r.gift_label ? String(r.gift_label) : undefined,
        active: Number(r.active) === 1,
        createdAt: String(r.created_at),
      }));
    }
    return memStore.promoCodes;
  },

  validatePromoCode: (rawCode: string, subtotal: number) => {
    const code = rawCode.trim().toUpperCase();
    const promo = serverStore.getPromoCodes().find((p) => p.code.toUpperCase() === code && p.active);
    if (!promo) {
      return { valid: false, error: "Invalid or expired promotional code." };
    }
    if (subtotal < promo.minSpend) {
      return {
        valid: false,
        error: `This privilege code requires a minimum order of £${promo.minSpend.toLocaleString("en-GB")}.`,
      };
    }
    let discountAmount = 0;
    if (promo.type === "percentage") {
      discountAmount = Math.round((subtotal * promo.value) / 100);
    } else if (promo.type === "fixed") {
      discountAmount = Math.min(subtotal, promo.value);
    }
    return {
      valid: true,
      promo,
      discountAmount,
      complimentaryGift: promo.giftLabel,
    };
  },

  subscribeNewsletter: (email: string) => {
    ensureSeeded();
    const clean = email.trim().toLowerCase();
    const now = new Date().toISOString();
    const db = getSqliteDb();
    if (db) {
      db.prepare("INSERT OR REPLACE INTO newsletter_subscribers (email, subscribed_at) VALUES (?, ?)").run(clean, now);
    } else {
      memStore.newsletter.add(clean);
    }
    return { email: clean, subscribedAt: now };
  },

  // ==========================================
  // DIAMONDS, ADVANCED FILTERS & "CHOOSE ONE FOR ME"
  // ==========================================
  getDiamonds: (filters?: {
    type?: string;
    shape?: string;
    minCarat?: number;
    maxCarat?: number;
    minPrice?: number;
    maxPrice?: number;
    colour?: string;
    clarity?: string;
    cut?: string;
    lab?: string;
    polish?: string;
    symmetry?: string;
    fluorescence?: string;
    minTable?: number;
    maxTable?: number;
    minDepth?: number;
    maxDepth?: number;
    minRatio?: number;
    maxRatio?: number;
    includeReserved?: boolean;
  }): Diamond[] => {
    cleanupExpiredReservations();
    const db = getSqliteDb();
    const all: Diamond[] = db
      ? db.prepare("SELECT data_json FROM diamonds ORDER BY price ASC").all().map((r) => JSON.parse(String(r.data_json)) as Diamond)
      : memStore.diamonds;

    return all.filter((d) => {
      if (!filters?.includeReserved && d.status === "sold") return false;
      if (filters?.type && filters.type !== "All" && d.type.toLowerCase() !== filters.type.toLowerCase()) return false;
      if (filters?.shape && filters.shape !== "All" && d.shape.toLowerCase() !== filters.shape.toLowerCase()) return false;
      if (typeof filters?.minCarat === "number" && d.carat < filters.minCarat) return false;
      if (typeof filters?.maxCarat === "number" && d.carat > filters.maxCarat) return false;
      if (typeof filters?.minPrice === "number" && d.price < filters.minPrice) return false;
      if (typeof filters?.maxPrice === "number" && d.price > filters.maxPrice) return false;
      if (filters?.colour && filters.colour !== "All" && d.colour.toLowerCase() !== filters.colour.toLowerCase()) return false;
      if (filters?.clarity && filters.clarity !== "All" && d.clarity.toLowerCase() !== filters.clarity.toLowerCase()) return false;
      if (filters?.cut && filters.cut !== "All" && d.cut.toLowerCase() !== filters.cut.toLowerCase()) return false;
      if (filters?.lab && filters.lab !== "All" && d.certificate.toLowerCase() !== filters.lab.toLowerCase()) return false;
      if (filters?.polish && filters.polish !== "All" && (d.polish || "").toLowerCase() !== filters.polish.toLowerCase()) return false;
      if (filters?.symmetry && filters.symmetry !== "All" && (d.symmetry || "").toLowerCase() !== filters.symmetry.toLowerCase()) return false;
      if (filters?.fluorescence && filters.fluorescence !== "All" && (d.fluorescence || "").toLowerCase() !== filters.fluorescence.toLowerCase()) return false;
      if (typeof filters?.minTable === "number" && typeof d.table === "number" && d.table < filters.minTable) return false;
      if (typeof filters?.maxTable === "number" && typeof d.table === "number" && d.table > filters.maxTable) return false;
      if (typeof filters?.minDepth === "number" && typeof d.depth === "number" && d.depth < filters.minDepth) return false;
      if (typeof filters?.maxDepth === "number" && typeof d.depth === "number" && d.depth > filters.maxDepth) return false;
      if (typeof filters?.minRatio === "number" && typeof d.ratio === "number" && d.ratio < filters.minRatio) return false;
      if (typeof filters?.maxRatio === "number" && typeof d.ratio === "number" && d.ratio > filters.maxRatio) return false;
      return true;
    });
  },

  recommendDiamond: (params: { shape?: string; type?: string; targetCarat?: number }): Diamond | null => {
    const candidates = serverStore.getDiamonds({
      shape: params.shape || "Round",
      type: params.type || "Natural",
    });
    const pool = candidates.length > 0 ? candidates : serverStore.getDiamonds({ type: params.type || "Natural" });
    if (pool.length === 0) return null;

    const target = params.targetCarat ?? 1.0;
    const scored = [...pool].sort((a, b) => {
      const aIdeal = (a.cut === "Ideal" || a.cut === "Excellent" ? 0 : 1) + Math.abs(a.carat - target);
      const bIdeal = (b.cut === "Ideal" || b.cut === "Excellent" ? 0 : 1) + Math.abs(b.carat - target);
      return aIdeal - bIdeal;
    });
    return scored[0] || null;
  },

  getDiamondById: (id: string): Diamond | undefined => {
    cleanupExpiredReservations();
    const db = getSqliteDb();
    if (db) {
      const row = db.prepare("SELECT data_json FROM diamonds WHERE id = ?").get(id);
      return row ? (JSON.parse(String(row.data_json)) as Diamond) : undefined;
    }
    return memStore.diamonds.find((d) => d.id === id);
  },

  reserveDiamond: (id: string, durationMinutes: number = 30) => {
    cleanupExpiredReservations();
    const diamond = serverStore.getDiamondById(id);
    if (!diamond) return { success: false, error: "Diamond not found in inventory." };
    if (diamond.status === "sold") return { success: false, error: "Diamond has already been acquired." };
    if (diamond.status === "reserved") return { success: false, error: "Diamond is currently reserved by another client." };

    const reservedUntil = new Date(Date.now() + durationMinutes * 60 * 1000).toISOString();
    diamond.status = "reserved";
    diamond.reservedUntil = reservedUntil;

    const db = getSqliteDb();
    if (db) {
      db.prepare("UPDATE diamonds SET status = 'reserved', reserved_until = ?, data_json = ?, updated_at = ? WHERE id = ?")
        .run(reservedUntil, JSON.stringify(diamond), new Date().toISOString(), id);
    }
    return { success: true, diamond };
  },

  releaseDiamond: (id: string): boolean => {
    const diamond = serverStore.getDiamondById(id);
    if (!diamond || diamond.status !== "reserved") return false;
    diamond.status = "available";
    diamond.reservedUntil = undefined;
    const db = getSqliteDb();
    if (db) {
      db.prepare("UPDATE diamonds SET status = 'available', reserved_until = NULL, data_json = ?, updated_at = ? WHERE id = ?")
        .run(JSON.stringify(diamond), new Date().toISOString(), id);
    }
    return true;
  },

  markDiamondSold: (id: string, _orderId?: string): boolean => {
    const diamond = serverStore.getDiamondById(id);
    if (!diamond) return false;
    diamond.status = "sold";
    diamond.reservedUntil = undefined;
    const db = getSqliteDb();
    if (db) {
      db.prepare("UPDATE diamonds SET status = 'sold', reserved_until = NULL, data_json = ?, updated_at = ? WHERE id = ?")
        .run(JSON.stringify(diamond), new Date().toISOString(), id);
    }
    return true;
  },

  syncDiamonds: (newDiamonds: Diamond[]): number => {
    ensureSeeded();
    if (!Array.isArray(newDiamonds) || newDiamonds.length === 0) return 0;
    const now = new Date().toISOString();
    const db = getSqliteDb();
    if (db) {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO diamonds (id, type, shape, carat, colour, clarity, cut, price, status, reserved_until, data_json, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const d of newDiamonds) {
        const enriched = { ...d, status: d.status || "available" };
        stmt.run(d.id, d.type, d.shape, d.carat, d.colour, d.clarity, d.cut, d.price, enriched.status, enriched.reservedUntil || null, JSON.stringify(enriched), now);
      }
      return newDiamonds.length;
    }
    memStore.diamonds = newDiamonds.map((d) => ({ ...d, status: d.status || "available" }));
    return memStore.diamonds.length;
  },

  // ==========================================
  // AUTHORITATIVE SERVER-SIDE REVALIDATION
  // ==========================================
  revalidateSelection: (
    items: Array<{
      productId?: string;
      name?: string;
      category?: string;
      metal?: string;
      bandStyle?: string;
      hiddenDiamondOption?: "none" | "bezel" | "bridge";
      diamondId?: string;
      price?: number;
      quantity?: number;
    }>,
    promoCode?: string
  ) => {
    cleanupExpiredReservations();
    const errors: string[] = [];
    let authoritativeSubtotal = 0;
    const validatedItems: unknown[] = [];

    for (const item of items) {
      const quantity = Math.max(1, item.quantity || 1);
      let calculatedItemPrice = 0;

      const prod = item.productId ? serverStore.getProductById(item.productId) : undefined;
      if (prod) {
        calculatedItemPrice += prod.price;
      } else if (item.price) {
        calculatedItemPrice += item.price;
      }

      if (item.bandStyle && item.bandStyle.toLowerCase().includes("pav")) {
        calculatedItemPrice += PAVE_BAND_SURCHARGE;
      }
      if (item.hiddenDiamondOption === "bezel" || item.hiddenDiamondOption === "bridge") {
        calculatedItemPrice += HIDDEN_DIAMOND_SURCHARGE;
      }
      if (item.metal && item.metal.includes("/")) {
        calculatedItemPrice += TWO_TONE_METAL_SURCHARGE;
      }

      let diamondInfo: Diamond | undefined;
      if (item.diamondId) {
        const foundDiamond = serverStore.getDiamondById(item.diamondId);
        if (foundDiamond) {
          if (foundDiamond.status === "sold") {
            errors.push(`Diamond ${item.diamondId} (${foundDiamond.carat}ct ${foundDiamond.shape}) is no longer available.`);
          } else {
            diamondInfo = foundDiamond;
            calculatedItemPrice += foundDiamond.price;
          }
        }
      }

      authoritativeSubtotal += calculatedItemPrice * quantity;
      validatedItems.push({
        ...item,
        productId: prod?.id || item.productId || "BESPOKE",
        productName: prod?.name || item.name || "MAH Creation",
        price: calculatedItemPrice,
        diamond: diamondInfo,
        quantity,
      });
    }

    let discountAmount = 0;
    let complimentaryGift: string | undefined;
    if (promoCode) {
      const promoCheck = serverStore.validatePromoCode(promoCode, authoritativeSubtotal);
      if (promoCheck.valid) {
        discountAmount = promoCheck.discountAmount || 0;
        complimentaryGift = promoCheck.complimentaryGift;
      }
    }

    const authoritativeVat = 0;
    const authoritativeTotal = Math.max(0, authoritativeSubtotal - discountAmount + authoritativeVat);

    return {
      valid: errors.length === 0,
      errors,
      authoritativeSubtotal,
      discountAmount,
      complimentaryGift,
      authoritativeVat,
      authoritativeTotal,
      items: validatedItems,
    };
  },

  hasProcessedWebhook: (eventId: string): boolean => {
    ensureSeeded();
    const db = getSqliteDb();
    if (db) {
      return Boolean(db.prepare("SELECT event_id FROM webhook_events WHERE event_id = ?").get(eventId));
    }
    return memStore.processedWebhookEvents.has(eventId);
  },

  recordWebhookEvent: (eventId: string) => {
    ensureSeeded();
    const db = getSqliteDb();
    if (db) {
      db.prepare("INSERT OR IGNORE INTO webhook_events (event_id, processed_at) VALUES (?, ?)").run(eventId, new Date().toISOString());
      return;
    }
    memStore.processedWebhookEvents.add(eventId);
  },
};
