"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, BarChart3, Bell, BookOpen, Calculator, CalendarDays, ChevronDown, CircleDollarSign, Diamond, Download, ExternalLink, FileText, Gem, Inbox, LayoutDashboard, Package, Pencil, Plus, Search, Settings, ShoppingBag, Sparkles, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { products as storefrontProducts, diamonds as storefrontDiamonds, money, resolveProductSku, exportMasterCatalogCsv, type Product } from "@/lib/demo-data";
import { AdminPricingCalculator } from "./admin-pricing-calculator";
import { CATALOG_CATEGORIES, METAL_SWATCHES, STONE_SHAPES, buildSmartSku, type CatalogCategoryCode, type MetalCode, type StoneShapeCode } from "@/lib/metal-swatches";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";

type AdminProduct = Product & { sku: string; stock: number; status: "Active" | "Draft" | "Archived"; featured: boolean };
type Order = { id: string; customer: string; email: string; total: number; date: string; status: "New" | "Preparing" | "Ready" | "Completed" | "Cancelled"; items: number };
type Enquiry = { id: string; name: string; subject: string; date: string; status: "New" | "In progress" | "Closed" };
type Appointment = { id: string; name: string; type: string; date: string; time: string; status: "Requested" | "Confirmed" | "Completed" | "Cancelled" };
type Article = { id: string; title: string; category: string; status: "Published" | "Draft"; updated: string };
type AdminState = { products: AdminProduct[]; orders: Order[]; enquiries: Enquiry[]; appointments: Appointment[]; articles: Article[]; settings: { storeOpen: boolean; appointmentsOpen: boolean; currency: string; lowStock: number; announcement: string } };

const seedState: AdminState = {
  products: storefrontProducts.map((product, index) => ({
    ...product,
    sku: resolveProductSku(product, index),
    stock: product.stockQty ?? ([4, 2, 7, 1, 8, 3, 6, 5, 9, 2][index % 10] || 3),
    status: index === 3 ? "Draft" : "Active",
    featured: Boolean(product.badge),
  })),
  orders: [
    { id: "MAH-1048", customer: "Amelia Hart", email: "amelia@example.com", total: 8650, date: "11 Sep 2026", status: "New", items: 1 },
    { id: "MAH-1047", customer: "Theo James", email: "theo@example.com", total: 2630, date: "10 Sep 2026", status: "Preparing", items: 2 },
    { id: "MAH-1046", customer: "Sofia Noor", email: "sofia@example.com", total: 1450, date: "09 Sep 2026", status: "Ready", items: 1 },
    { id: "MAH-1045", customer: "Oliver Reed", email: "oliver@example.com", total: 980, date: "08 Sep 2026", status: "Completed", items: 1 },
  ],
  enquiries: [
    { id: "ENQ-238", name: "Nadia Khan", subject: "Bespoke engagement ring", date: "Today, 10:42", status: "New" },
    { id: "ENQ-237", name: "Ethan Cole", subject: "Diamond guidance", date: "Yesterday, 16:20", status: "In progress" },
    { id: "ENQ-236", name: "Hana Malik", subject: "Wedding ring sizing", date: "09 Sep, 11:05", status: "Closed" },
  ],
  appointments: [
    { id: "APT-092", name: "Iris Bennett", type: "Engagement rings", date: "15 Sep 2026", time: "10:00", status: "Requested" },
    { id: "APT-091", name: "Adam Farooq", type: "Bespoke", date: "15 Sep 2026", time: "12:30", status: "Confirmed" },
    { id: "APT-090", name: "Maya Lewis", type: "Jewellery", date: "17 Sep 2026", time: "15:00", status: "Confirmed" },
  ],
  articles: [
    { id: "ART-01", title: "A considered guide to diamond shapes", category: "Education", status: "Published", updated: "11 Sep 2026" },
    { id: "ART-02", title: "Inside the MAH design conversation", category: "The Atelier", status: "Draft", updated: "10 Sep 2026" },
    { id: "ART-03", title: "Choosing a wedding ring together", category: "Guides", status: "Published", updated: "07 Sep 2026" },
  ],
  settings: { storeOpen: true, appointmentsOpen: true, currency: "GBP", lowStock: 3, announcement: "Book a personal appointment with an MAH expert." },
};

const nav = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products & SKUs", icon: Gem },
  { id: "pricing", label: "Pricing Recipe", icon: Calculator },
  { id: "diamonds", label: "Diamonds", icon: Diamond },
  { id: "orders", label: "Orders", icon: ShoppingBag, count: 1 },
  { id: "clients", label: "Clients", icon: Users },
  { id: "appointments", label: "Appointments", icon: CalendarDays, count: 1 },
  { id: "enquiries", label: "Enquiries", icon: Inbox, count: 1 },
  { id: "journal", label: "Journal & pages", icon: BookOpen },
  { id: "settings", label: "Settings", icon: Settings },
];

function useAdminState() {
  const [state, setState] = useState<AdminState>(seedState);
  const [ready, setReady] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => { try { const saved = localStorage.getItem("mah-admin-demo"); if (saved) setState(JSON.parse(saved)); } catch {} setReady(true); }, 0); return () => window.clearTimeout(timer); }, []);
  useEffect(() => { if (ready) localStorage.setItem("mah-admin-demo", JSON.stringify(state)); }, [state, ready]);
  return [state, setState] as const;
}

function StatusBadge({ value }: { value: string }) {
  const tone = ["Active", "Published", "Completed", "Closed", "Confirmed"].includes(value) ? "good" : ["New", "Requested", "Ready"].includes(value) ? "attention" : ["Cancelled", "Archived"].includes(value) ? "muted" : "neutral";
  return <span className={`admin-status ${tone}`}><i />{value}</span>;
}

function Metric({ label, value, note, icon: Icon }: { label: string; value: string; note: string; icon: typeof BarChart3 }) {
  return <article className="admin-metric"><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div><Icon /></article>;
}

function Overview({ state, go }: { state: AdminState; go: (id: string) => void }) {
  const revenue = state.orders.filter((o) => o.status !== "Cancelled").reduce((sum, order) => sum + order.total, 0);
  return <><div className="admin-metrics"><Metric label="Order revenue" value={money(revenue)} note="Active & completed Maison orders" icon={CircleDollarSign} /><Metric label="Open orders" value={String(state.orders.filter((o) => !["Completed", "Cancelled"].includes(o.status)).length)} note="1 requires attention today" icon={ShoppingBag} /><Metric label="Catalogue" value={String(state.products.length + storefrontDiamonds.length)} note={`${state.products.filter((p) => p.stock <= state.settings.lowStock).length} low-stock pieces`} icon={Package} /><Metric label="Client requests" value={String(state.enquiries.filter((e) => e.status !== "Closed").length + state.appointments.filter((a) => a.status === "Requested").length)} note="Enquiries and appointments" icon={Users} /></div><div className="admin-overview-grid"><section className="admin-card admin-chart"><div className="admin-card-head"><div><p>Store performance</p><h2>Seven-day activity</h2></div><span>Live metrics</span></div><div className="bar-chart" aria-label="Seven day order activity">{[38, 54, 42, 72, 58, 88, 66].map((height, index) => <div key={index}><i style={{ height: `${height}%` }} /><span>{["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"][index]}</span></div>)}</div></section><section className="admin-card"><div className="admin-card-head"><div><p>Attention</p><h2>What needs you</h2></div></div><button className="attention-row" onClick={() => go("orders")}><span><ShoppingBag />New order awaiting review</span><strong>1</strong></button><button className="attention-row" onClick={() => go("appointments")}><span><CalendarDays />Appointment request</span><strong>1</strong></button><button className="attention-row" onClick={() => go("products")}><span><Archive />Low-stock catalogue items</span><strong>{state.products.filter((p) => p.stock <= state.settings.lowStock).length}</strong></button><button className="attention-row" onClick={() => go("enquiries")}><span><Inbox />New client enquiry</span><strong>1</strong></button></section></div><section className="admin-card"><div className="admin-card-head"><div><p>Latest activity</p><h2>Recent orders</h2></div><button onClick={() => go("orders")}>View all <ExternalLink size={14} /></button></div><OrdersTable orders={state.orders.slice(0, 4)} /></section></>;
}

function OrdersTable({ orders, onStatus }: { orders: Order[]; onStatus?: (id: string, status: Order["status"]) => void }) {
  return <Table className="admin-table"><TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Client</TableHead><TableHead>Date</TableHead><TableHead>Items</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead>{onStatus && <TableHead>Update</TableHead>}</TableRow></TableHeader><TableBody>{orders.map((order) => <TableRow key={order.id}><TableCell><strong>{order.id}</strong></TableCell><TableCell><span className="admin-person">{order.customer}<small>{order.email}</small></span></TableCell><TableCell>{order.date}</TableCell><TableCell>{order.items}</TableCell><TableCell><strong>{money(order.total)}</strong></TableCell><TableCell><StatusBadge value={order.status} /></TableCell>{onStatus && <TableCell><select value={order.status} onChange={(e) => onStatus(order.id, e.target.value as Order["status"])}><option>New</option><option>Preparing</option><option>Ready</option><option>Completed</option><option>Cancelled</option></select></TableCell>}</TableRow>)}</TableBody></Table>;
}

function ProductsView({ state, setState }: { state: AdminState; setState: React.Dispatch<React.SetStateAction<AdminState>> }) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [deleting, setDeleting] = useState<AdminProduct | null>(null);

  const filtered = state.products.filter((p) => {
    const matchesSearch = `${p.name} ${p.sku} ${p.category} ${p.style}`.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (categoryFilter === "ALL") return true;
    return p.sku.startsWith(`${categoryFilter}-`) || p.categoryCode === categoryFilter;
  });

  const save = (product: AdminProduct) => {
    setState((current) => ({
      ...current,
      products: current.products.some((p) => p.id === product.id)
        ? current.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...current.products],
    }));
    setEditing(null);
    toast.success("Master catalogue updated");
  };

  const create = () => {
    const nextSeq = state.products.length + 1;
    const sku = buildSmartSku({
      categoryCode: "ER",
      subCategory: "SOL",
      metalCode: "PT",
      stoneShapeCode: "RD",
      caratWeight: 1.0,
      sequence: nextSeq,
    });
    setEditing({
      id: `MAH-${Date.now().toString().slice(-5)}`,
      sku,
      categoryCode: "ER",
      name: "New sample piece",
      category: "engagement",
      style: "Solitaire",
      metal: "Platinum 950",
      metalCode: "PT",
      price: 1950,
      description: "Add the approved product description.",
      image: "/images/mah-hero-concept.png",
      stock: 5,
      status: "Draft",
      featured: false,
    });
  };

  const handleExportMasterCsv = () => {
    const csv = exportMasterCatalogCsv(state.products);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "MAH_Jewellery_Master_Catalog.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Exported 29-column Master Catalog (CSV).");
  };

  return (
    <>
      <div className="admin-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <label className="admin-search">
          <Search />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products or Smart SKU" />
        </label>
        <div className="admin-segment" style={{ flexWrap: "wrap" }}>
          <button className={categoryFilter === "ALL" ? "active" : ""} onClick={() => setCategoryFilter("ALL")}>All ({state.products.length})</button>
          {CATALOG_CATEGORIES.map((c) => (
            <button key={c.code} className={categoryFilter === c.code ? "active" : ""} onClick={() => setCategoryFilter(c.code)} title={c.plural}>
              {c.code}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="admin-secondary" onClick={handleExportMasterCsv}><Download size={14} />Export Excel CSV</button>
          <button className="admin-primary" onClick={create}><Plus />Add product</button>
        </div>
      </div>
      <section className="admin-card">
        <Table className="admin-table">
          <TableHeader>
            <TableRow>
              <TableHead>Piece &amp; Smart SKU</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Retail Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <span className="admin-person">
                    <strong>{product.name}</strong>
                    <small>{product.sku} · {product.metal}</small>
                  </span>
                </TableCell>
                <TableCell className="admin-capitalize">{product.categoryCode || product.category} · {product.style}</TableCell>
                <TableCell>{money(product.price)}</TableCell>
                <TableCell><span className={product.stock <= state.settings.lowStock ? "stock-low" : ""}>{product.stock}</span></TableCell>
                <TableCell><StatusBadge value={product.status} /></TableCell>
                <TableCell><Switch checked={product.featured} onCheckedChange={(featured) => setState((current) => ({ ...current, products: current.products.map((p) => (p.id === product.id ? { ...p, featured } : p)) }))} /></TableCell>
                <TableCell><div className="row-actions"><button onClick={() => setEditing(product)} aria-label={`Edit ${product.name}`}><Pencil /></button><button onClick={() => setDeleting(product)} aria-label={`Archive ${product.name}`}><Trash2 /></button></div></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
      <ProductDialog product={editing} onClose={() => setEditing(null)} onSave={save} />
      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent className="admin-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Archive this product?</AlertDialogTitle>
            <AlertDialogDescription>It will be removed from the current admin catalogue. This change can be reset from Settings.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (deleting) setState((current) => ({ ...current, products: current.products.filter((p) => p.id !== deleting.id) })); setDeleting(null); toast.success("Product archived"); }}>Archive</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function ProductDialog({ product, onClose, onSave }: { product: AdminProduct | null; onClose: () => void; onSave: (product: AdminProduct) => void }) {
  if (!product) return null;
  return <ProductDialogForm key={product.id} product={product} onClose={onClose} onSave={onSave} />;
}

function ProductDialogForm({ product, onClose, onSave }: { product: AdminProduct; onClose: () => void; onSave: (product: AdminProduct) => void }) {
  const [draft, setDraft] = useState<AdminProduct>(product);
  const regenerateSku = (catCode: CatalogCategoryCode, metalCode: MetalCode, shapeCode: StoneShapeCode) => {
    const newSku = buildSmartSku({
      categoryCode: catCode,
      subCategory: draft.style || "STD",
      metalCode,
      stoneShapeCode: shapeCode,
      caratWeight: draft.centerStoneCarat ?? 1.0,
      sequence: Math.floor(Math.random() * 900) + 100,
    });
    const catDef = CATALOG_CATEGORIES.find((c) => c.code === catCode);
    const metalDef = METAL_SWATCHES.find((m) => m.code === metalCode);
    setDraft({
      ...draft,
      sku: newSku,
      categoryCode: catCode,
      category: catDef?.routeCategory || draft.category,
      metalCode,
      metal: metalDef?.name || draft.metal,
      stoneShapeCode: shapeCode,
    });
  };
  return (
    <Dialog open={Boolean(product)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="admin-dialog product-editor">
        <DialogHeader>
          <DialogTitle>{statefulName(product) ? "Edit product" : "Add product"}</DialogTitle>
          <DialogDescription>Smart SKU format: [Category]-[SubCategory]-[Metal]-[StoneShape]-[Carat]-[Seq].</DialogDescription>
        </DialogHeader>
        <div className="admin-form">
          <label className="wide">Product name<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
          <label>Smart SKU<input value={draft.sku} onChange={(e) => setDraft({ ...draft, sku: e.target.value })} /></label>
          <label>Category Code (8 Categories)
            <select
              value={draft.categoryCode || "ER"}
              onChange={(e) => regenerateSku(e.target.value as CatalogCategoryCode, draft.metalCode || "PT", draft.stoneShapeCode || "RD")}
            >
              {CATALOG_CATEGORIES.map((c) => (
                <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
              ))}
            </select>
          </label>
          <label>Metal Code
            <select
              value={draft.metalCode || "PT"}
              onChange={(e) => regenerateSku(draft.categoryCode || "ER", e.target.value as MetalCode, draft.stoneShapeCode || "RD")}
            >
              {METAL_SWATCHES.map((m) => (
                <option key={m.code} value={m.code}>{m.code} — {m.name}</option>
              ))}
            </select>
          </label>
          <label>Stone Shape Code
            <select
              value={draft.stoneShapeCode || "RD"}
              onChange={(e) => regenerateSku(draft.categoryCode || "ER", draft.metalCode || "PT", e.target.value as StoneShapeCode)}
            >
              {STONE_SHAPES.map((s) => (
                <option key={s.code} value={s.code}>{s.code} — {s.name}</option>
              ))}
            </select>
          </label>
          <label>Sub-Category / Style<input value={draft.style} onChange={(e) => setDraft({ ...draft, style: e.target.value })} /></label>
          <label>Retail Price (GBP)<input type="number" value={draft.price} onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })} /></label>
          <label>Stock Qty<input type="number" value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: Number(e.target.value) })} /></label>
          <label>Status<select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as AdminProduct["status"] })}><option>Active</option><option>Draft</option><option>Archived</option></select></label>
          <label className="wide">Description<textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label>
        </div>
        <DialogFooter>
          <button className="admin-secondary" onClick={onClose}>Cancel</button>
          <button className="admin-primary" onClick={() => onSave(draft)}>Save product</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function statefulName(product: AdminProduct) { return !product.name.startsWith("New sample"); }

function DiamondsView() {
  const [type, setType] = useState("All");
  const [liveDiamonds, setLiveDiamonds] = useState(storefrontDiamonds);
  const [syncing, setSyncing] = useState(false);
  const [status, setStatus] = useState<{
    connected: boolean;
    environment: string;
    naturalCount: number;
    labGrownCount: number;
    gemstonesConnected: boolean;
    markupPercent: number;
    endpoint: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/diamonds/sync")
      .then((r) => (r.ok ? (r.json() as Promise<NonNullable<typeof status>>) : null))
      .then((d) => {
        if (d) setStatus(d);
      })
      .catch(() => {});

    fetch("/api/diamonds?type=Natural&limit=25")
      .then((r) => (r.ok ? (r.json() as Promise<{ diamonds?: typeof storefrontDiamonds }>) : null))
      .then((d) => {
        if (Array.isArray(d?.diamonds) && d.diamonds.length > 0) {
          setLiveDiamonds(d.diamonds);
        }
      })
      .catch(() => {});
  }, []);

  const handleSyncNow = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/diamonds/sync", { method: "POST" });
      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        telemetry?: { totalDiamonds: number; environment: string };
      };
      if (res.ok && data.success && data.telemetry) {
        toast.success("Nivoda live inventory synced", {
          description: `${data.telemetry.totalDiamonds} stones refreshed (${data.telemetry.environment})`,
        });
        const listRes = await fetch(`/api/diamonds?type=${type === "Lab-grown" ? "Lab-grown" : "Natural"}&limit=30`);
        if (listRes.ok) {
          const listData = (await listRes.json()) as { diamonds?: typeof storefrontDiamonds };
          if (Array.isArray(listData.diamonds) && listData.diamonds.length > 0) {
            setLiveDiamonds(listData.diamonds);
          }
        }
      } else {
        toast.error("Sync failed", { description: data.error || "Could not reach Nivoda" });
      }
    } catch {
      toast.error("Sync failed", { description: "Network error contacting Nivoda" });
    } finally {
      setSyncing(false);
    }
  };

  const handleSwitchType = (item: string) => {
    setType(item);
    const queryType = item === "Lab-grown" ? "Lab-grown" : "Natural";
    fetch(`/api/diamonds?type=${queryType}&limit=25`)
      .then((r) => (r.ok ? (r.json() as Promise<{ diamonds?: typeof storefrontDiamonds }>) : null))
      .then((d) => {
        if (Array.isArray(d?.diamonds) && d.diamonds.length > 0) {
          setLiveDiamonds(d.diamonds);
        }
      })
      .catch(() => {});
  };

  const list = liveDiamonds.filter((d) => type === "All" || d.type === type);

  return (
    <>
      <div className="admin-metrics">
        <Metric
          label="Nivoda Feed"
          value={status ? (status.connected ? `Live (${status.environment})` : "Offline") : "Checking..."}
          note={status?.gemstonesConnected ? "Diamonds + Gemstones API active" : "GraphQL API connector"}
          icon={Sparkles}
        />
        <Metric
          label="Natural Pool"
          value={status ? status.naturalCount.toLocaleString() : "—"}
          note="GIA & IGI certified natural stones"
          icon={Diamond}
        />
        <Metric
          label="Lab-Grown Pool"
          value={status ? status.labGrownCount.toLocaleString() : "—"}
          note="GIA & IGI certified lab stones"
          icon={Gem}
        />
        <Metric
          label="Retail Markup"
          value={status ? `+${status.markupPercent}%` : "+35%"}
          note="Auto GBP conversion & margin"
          icon={CircleDollarSign}
        />
      </div>

      <div className="admin-toolbar">
        <div className="admin-segment">
          {["All", "Natural", "Lab-grown"].map((item) => (
            <button
              className={type === item ? "active" : ""}
              key={item}
              onClick={() => handleSwitchType(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <button className="admin-primary" onClick={handleSyncNow} disabled={syncing}>
          <Plus />
          {syncing ? "Syncing Nivoda..." : "Sync Live Nivoda Feed"}
        </button>
      </div>

      <section className="admin-card">
        <Table className="admin-table">
          <TableHeader>
            <TableRow>
              <TableHead>Reference</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Shape</TableHead>
              <TableHead>Carat</TableHead>
              <TableHead>Colour</TableHead>
              <TableHead>Clarity</TableHead>
              <TableHead>Cut</TableHead>
              <TableHead>Lab</TableHead>
              <TableHead>Retail Price</TableHead>
              <TableHead>Availability</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((diamond) => (
              <TableRow key={diamond.id}>
                <TableCell>
                  <strong>{diamond.reportNumber || diamond.id.slice(0, 14)}</strong>
                </TableCell>
                <TableCell>{diamond.type}</TableCell>
                <TableCell>{diamond.shape}</TableCell>
                <TableCell>{diamond.carat.toFixed(2)}</TableCell>
                <TableCell>{diamond.colour}</TableCell>
                <TableCell>{diamond.clarity}</TableCell>
                <TableCell>{diamond.cut}</TableCell>
                <TableCell>{diamond.certificate}</TableCell>
                <TableCell>{money(diamond.price)}</TableCell>
                <TableCell>
                  <StatusBadge value={diamond.availability === "AVAILABLE" || !diamond.availability ? "Active" : diamond.availability} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <div className="admin-callout">
        <Sparkles />
        <div>
          <strong>Nivoda GraphQL API Connected ({status?.environment || "staging"})</strong>
          <p>
            Automatically fetching live GIA &amp; IGI diamonds from {status?.endpoint || "Nivoda GraphQL"}. To switch from Staging to Production, update{" "}
            <code>NIVODA_API_URL</code>, <code>NIVODA_USERNAME</code>, and <code>NIVODA_PASSWORD</code> in Coolify environment variables once{" "}
            <code>tech@nivoda.com</code> enables production access.
          </p>
        </div>
      </div>
    </>
  );
}

function SimpleRecords({ kind, state, setState }: { kind: "appointments" | "enquiries" | "journal"; state: AdminState; setState: React.Dispatch<React.SetStateAction<AdminState>> }) {
  if (kind === "appointments") return <section className="admin-card"><Table className="admin-table"><TableHeader><TableRow><TableHead>Reference</TableHead><TableHead>Client</TableHead><TableHead>Subject</TableHead><TableHead>Date</TableHead><TableHead>Time</TableHead><TableHead>Status</TableHead><TableHead>Update</TableHead></TableRow></TableHeader><TableBody>{state.appointments.map((item) => <TableRow key={item.id}><TableCell><strong>{item.id}</strong></TableCell><TableCell>{item.name}</TableCell><TableCell>{item.type}</TableCell><TableCell>{item.date}</TableCell><TableCell>{item.time}</TableCell><TableCell><StatusBadge value={item.status} /></TableCell><TableCell><select value={item.status} onChange={(e) => setState((current) => ({ ...current, appointments: current.appointments.map((a) => a.id === item.id ? { ...a, status: e.target.value as Appointment["status"] } : a) }))}><option>Requested</option><option>Confirmed</option><option>Completed</option><option>Cancelled</option></select></TableCell></TableRow>)}</TableBody></Table></section>;
  if (kind === "enquiries") return <section className="admin-card"><Table className="admin-table"><TableHeader><TableRow><TableHead>Reference</TableHead><TableHead>Client</TableHead><TableHead>Subject</TableHead><TableHead>Received</TableHead><TableHead>Status</TableHead><TableHead>Update</TableHead></TableRow></TableHeader><TableBody>{state.enquiries.map((item) => <TableRow key={item.id}><TableCell><strong>{item.id}</strong></TableCell><TableCell>{item.name}</TableCell><TableCell>{item.subject}</TableCell><TableCell>{item.date}</TableCell><TableCell><StatusBadge value={item.status} /></TableCell><TableCell><select value={item.status} onChange={(e) => setState((current) => ({ ...current, enquiries: current.enquiries.map((a) => a.id === item.id ? { ...a, status: e.target.value as Enquiry["status"] } : a) }))}><option>New</option><option>In progress</option><option>Closed</option></select></TableCell></TableRow>)}</TableBody></Table></section>;
  return <><div className="admin-toolbar"><span>Manage editorial stories and core page copy.</span><button className="admin-primary"><Plus />New article</button></div><section className="admin-card"><Table className="admin-table"><TableHeader><TableRow><TableHead>Article</TableHead><TableHead>Category</TableHead><TableHead>Updated</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{state.articles.map((item) => <TableRow key={item.id}><TableCell><span className="admin-person"><strong>{item.title}</strong><small>{item.id}</small></span></TableCell><TableCell>{item.category}</TableCell><TableCell>{item.updated}</TableCell><TableCell><StatusBadge value={item.status} /></TableCell><TableCell><button className="icon-button"><Pencil /></button></TableCell></TableRow>)}</TableBody></Table></section></>;
}

function ClientsView({ state }: { state: AdminState }) {
  const clients = [...new Map(state.orders.map((order) => [order.email, order])).values()];
  return <section className="admin-card"><Table className="admin-table"><TableHeader><TableRow><TableHead>Client</TableHead><TableHead>Latest order</TableHead><TableHead>Order value</TableHead><TableHead>Relationship</TableHead></TableRow></TableHeader><TableBody>{clients.map((client) => <TableRow key={client.email}><TableCell><span className="admin-person"><strong>{client.customer}</strong><small>{client.email}</small></span></TableCell><TableCell>{client.id}</TableCell><TableCell>{money(client.total)}</TableCell><TableCell><StatusBadge value={client.status === "Completed" ? "Client" : "Active order"} /></TableCell></TableRow>)}</TableBody></Table></section>;
}

function SettingsView({ state, setState }: { state: AdminState; setState: React.Dispatch<React.SetStateAction<AdminState>> }) {
  const settings = state.settings; const update = (patch: Partial<AdminState["settings"]>) => setState((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
  return <div className="settings-grid"><section className="admin-card settings-panel"><p>Store controls</p><h2>Commerce availability</h2><label className="setting-row"><span><strong>Storefront ordering</strong><small>Allow customers to begin checkout</small></span><Switch checked={settings.storeOpen} onCheckedChange={(storeOpen) => update({ storeOpen })} /></label><label className="setting-row"><span><strong>Appointment requests</strong><small>Show booking availability</small></span><Switch checked={settings.appointmentsOpen} onCheckedChange={(appointmentsOpen) => update({ appointmentsOpen })} /></label><label className="setting-field">Display currency<select value={settings.currency} onChange={(e) => update({ currency: e.target.value })}><option>GBP</option><option>USD</option><option>AED</option><option>EUR</option></select></label><label className="setting-field">Low-stock alert at<input type="number" value={settings.lowStock} onChange={(e) => update({ lowStock: Number(e.target.value) })} /></label></section><section className="admin-card settings-panel"><p>Storefront message</p><h2>Announcement bar</h2><label className="setting-field">Current message<textarea value={settings.announcement} onChange={(e) => update({ announcement: e.target.value })} /></label><button className="admin-primary" onClick={() => toast.success("Sample settings saved locally")}>Save settings</button></section><section className="admin-card settings-panel"><p>Production connections</p><h2>Integration readiness</h2>{[["Diamond inventory (Nivoda GraphQL)", "Active"], ["Payment provider (Stripe)", "Awaiting credentials"], ["Email delivery (SMTP)", "Awaiting credentials"], ["Shipping & tax", "Awaiting credentials"], ["Media storage", "Awaiting credentials"], ["Analytics", "Awaiting credentials"]].map(([item, statusText]) => <div className="integration-row" key={item}><span>{item}</span><StatusBadge value={statusText} /></div>)}</section><section className="admin-card settings-panel danger-panel"><p>Demo data</p><h2>Reset this control centre</h2><p>Restore all sample products, orders, requests and settings to their original state.</p><button className="admin-secondary" onClick={() => { localStorage.removeItem("mah-admin-demo"); location.reload(); }}>Reset sample data</button></section></div>;
}

function OrdersView({ state, setState }: { state: AdminState; setState: React.Dispatch<React.SetStateAction<AdminState>> }) {
  const [filter, setFilter] = useState("All"); const orders = state.orders.filter((o) => filter === "All" || o.status === filter);
  return <><div className="admin-toolbar"><div className="admin-segment">{["All", "New", "Preparing", "Ready", "Completed"].map((item) => <button className={filter === item ? "active" : ""} key={item} onClick={() => setFilter(item)}>{item}</button>)}</div><button className="admin-secondary"><FileText />Export</button></div><section className="admin-card"><OrdersTable orders={orders} onStatus={(id, status) => { setState((current) => ({ ...current, orders: current.orders.map((o) => o.id === id ? { ...o, status } : o) })); toast.success("Sample order status updated"); }} /></section></>;
}

const titles: Record<string, [string, string]> = { overview: ["Good afternoon", "A focused view of today’s MAH activity."], products: ["Products & Smart SKUs", "Manage all 8 catalogue categories, smart SKUs, pricing and Master Excel exports."], pricing: ["Wedding Band Pricing Recipe", "Confidential weight, metal spot, labour, markup and 26,325-row matrix engine."], diamonds: ["Diamond inventory", "Review sample stones and prepare live supplier imports."], orders: ["Orders", "Track every order from payment review to fulfilment."], clients: ["Clients", "A relationship-led view of purchasers and active orders."], appointments: ["Appointments", "Confirm and manage personal consultations."], enquiries: ["Expert enquiries", "Keep every client conversation moving."], journal: ["Journal & pages", "Control editorial stories and core website content."], settings: ["Settings", "Store availability, messaging and production connections."] };

export function AdminPortal({ initialSection, userName, demoMode }: { initialSection: string; userName: string; demoMode: boolean }) {
  const router = useRouter(); const active = titles[initialSection] ? initialSection : "overview"; const [state, setState] = useAdminState();
  const go = (id: string) => router.push(id === "overview" ? "/admin" : `/admin/${id}`);
  const content = active === "overview" ? <Overview state={state} go={go} /> : active === "products" ? <ProductsView state={state} setState={setState} /> : active === "pricing" ? <AdminPricingCalculator /> : active === "diamonds" ? <DiamondsView /> : active === "orders" ? <OrdersView state={state} setState={setState} /> : active === "clients" ? <ClientsView state={state} /> : active === "appointments" || active === "enquiries" || active === "journal" ? <SimpleRecords kind={active} state={state} setState={setState} /> : <SettingsView state={state} setState={setState} />;
  return <div className="admin-app"><SidebarProvider><Sidebar collapsible="offcanvas" className="admin-sidebar"><SidebarHeader><Link href="/admin" className="admin-brand"><span>MAH</span><small>Administration</small></Link></SidebarHeader><SidebarContent><SidebarGroup><SidebarGroupLabel>Operations</SidebarGroupLabel><SidebarGroupContent><SidebarMenu>{nav.map(({ id, label, icon: Icon, count }) => <SidebarMenuItem key={id}><SidebarMenuButton isActive={active === id} onClick={() => go(id)} tooltip={label}><Icon /><span>{label}</span>{count ? <em>{count}</em> : null}</SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></SidebarGroupContent></SidebarGroup></SidebarContent><SidebarFooter><Link href="/" className="admin-view-store"><ExternalLink />View storefront</Link><div className="admin-user"><span>{userName.slice(0, 1).toUpperCase()}</span><div><strong>{userName}</strong><small>{demoMode ? "Local demo access" : "Authorised administrator"}</small></div></div></SidebarFooter></Sidebar><SidebarInset className="admin-main"><header className="admin-topbar"><SidebarTrigger /><div className="admin-breadcrumb"><span>MAH</span><ChevronDown /><strong>{active === "overview" ? "Overview" : titles[active][0]}</strong></div><div className="admin-top-actions"><Link href="/" title="View storefront"><ExternalLink /></Link><button title="Notifications"><Bell /><i /></button></div></header>{demoMode && <div className="admin-demo-banner"><Sparkles />MAH Maison Back-Office — Confidential administration session active.</div>}<div className="admin-content"><div className="admin-page-head"><div><p>{active === "overview" ? new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "MAH Administration"}</p><h1>{titles[active][0]}{active === "overview" ? `, ${userName.split(" ")[0]}.` : ""}</h1><span>{titles[active][1]}</span></div>{active === "overview" && <button className="admin-primary" onClick={() => go("products")}><Plus />Add a product</button>}</div>{content}</div></SidebarInset></SidebarProvider></div>;
}
