import React, { useState, useMemo } from "react";
import {
  Factory,
  Store,
  UserRound,
  ShieldCheck,
  ShieldAlert,
  PackagePlus,
  Users,
  ArrowRightCircle,
  Fingerprint,
  History,
  CheckCircle2,
  XCircle,
  Link2,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Helpers: mock chain state (mirrors the Solidity `product` contract's data
// model — sellers, productItems, and the custody mappings between them)
// ---------------------------------------------------------------------------

function genSerial() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 10; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `SN-${s.slice(0, 4)}-${s.slice(4, 8)}`;
}

function genCode(prefix) {
  const chars = "0123456789ABCDEF";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${s}`;
}

const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,500&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

  .pv-root {
    --bg: #0b0f1a;
    --panel: #131a2b;
    --panel-2: #1a2338;
    --border: #2a3352;
    --text: #e9e7de;
    --muted: #8993a8;
    --gold: #c9a227;
    --gold-bright: #e8c55a;
    --verified: #3fa796;
    --counterfeit: #c1443c;
    background: var(--bg);
    color: var(--text);
    font-family: 'Inter', sans-serif;
    min-height: 100vh;
  }
  .pv-root * { box-sizing: border-box; }
  .pv-display { font-family: 'Fraunces', serif; }
  .pv-mono { font-family: 'IBM Plex Mono', monospace; letter-spacing: 0.02em; }

  .pv-noise {
    background-image: radial-gradient(circle at 20% 20%, rgba(201,162,39,0.06), transparent 40%),
                       radial-gradient(circle at 80% 0%, rgba(63,167,150,0.05), transparent 35%);
  }

  .pv-card {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 4px;
  }
  .pv-card-inset {
    background: var(--panel-2);
    border: 1px solid var(--border);
    border-radius: 4px;
  }

  .pv-input {
    background: var(--bg);
    border: 1px solid var(--border);
    color: var(--text);
    border-radius: 3px;
    padding: 0.55rem 0.7rem;
    font-size: 0.85rem;
    width: 100%;
    outline: none;
    transition: border-color 0.15s ease;
  }
  .pv-input:focus { border-color: var(--gold); }
  .pv-input::placeholder { color: var(--muted); }

  .pv-label {
    color: var(--muted);
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    margin-bottom: 0.35rem;
    display: block;
  }

  .pv-btn {
    font-family: 'Inter', sans-serif;
    font-weight: 600;
    font-size: 0.82rem;
    border-radius: 3px;
    padding: 0.65rem 1.1rem;
    border: 1px solid var(--border);
    background: transparent;
    color: var(--text);
    cursor: pointer;
    transition: all 0.15s ease;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }
  .pv-btn:hover { border-color: var(--gold); color: var(--gold-bright); }
  .pv-btn:disabled { opacity: 0.35; cursor: not-allowed; }
  .pv-btn-gold {
    background: var(--gold);
    border-color: var(--gold);
    color: #14100a;
  }
  .pv-btn-gold:hover { background: var(--gold-bright); border-color: var(--gold-bright); color: #14100a; }

  .pv-chain-line {
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--border) 15%, var(--border) 85%, transparent);
    flex: 1;
  }
  .pv-chain-line.active {
    background: linear-gradient(90deg, transparent, var(--gold) 15%, var(--gold) 85%, transparent);
  }

  .pv-node {
    width: 3rem; height: 3rem;
    border-radius: 999px;
    display: flex; align-items: center; justify-content: center;
    border: 1px solid var(--border);
    background: var(--panel);
    color: var(--muted);
    transition: all 0.2s ease;
    cursor: pointer;
  }
  .pv-node.active {
    border-color: var(--gold);
    color: var(--gold-bright);
    box-shadow: 0 0 0 4px rgba(201,162,39,0.12);
  }

  .pv-table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
  .pv-table th {
    text-align: left;
    color: var(--muted);
    font-weight: 500;
    text-transform: uppercase;
    font-size: 0.65rem;
    letter-spacing: 0.1em;
    padding: 0.5rem 0.75rem;
    border-bottom: 1px solid var(--border);
  }
  .pv-table td {
    padding: 0.6rem 0.75rem;
    border-bottom: 1px solid var(--border);
    color: var(--text);
  }
  .pv-table tr:last-child td { border-bottom: none; }

  .pv-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.15rem 0.55rem;
    border-radius: 999px;
    font-size: 0.68rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .pv-pill-available { background: rgba(139,147,168,0.15); color: var(--muted); }
  .pv-pill-held { background: rgba(201,162,39,0.15); color: var(--gold-bright); }
  .pv-pill-sold { background: rgba(63,167,150,0.15); color: var(--verified); }

  .pv-tab {
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--muted);
    margin-top: 0.4rem;
  }
  .pv-tab.active { color: var(--gold-bright); }

  @keyframes pv-stamp {
    0% { transform: scale(2.2) rotate(-14deg); opacity: 0; }
    55% { transform: scale(0.94) rotate(-14deg); opacity: 1; }
    75% { transform: scale(1.05) rotate(-14deg); }
    100% { transform: scale(1) rotate(-14deg); opacity: 1; }
  }
  .pv-seal {
    animation: pv-stamp 0.5s cubic-bezier(.2,.9,.3,1.2);
  }

  .pv-scrollbar::-webkit-scrollbar { height: 6px; width: 6px; }
  .pv-scrollbar::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }
`;

// ---------------------------------------------------------------------------

function ChainNav({ role, setRole }) {
  const nodes = [
    { id: "manufacturer", label: "Manufacturer", icon: Factory },
    { id: "seller", label: "Seller", icon: Store },
    { id: "consumer", label: "Consumer", icon: UserRound },
  ];
  return (
    <div className="flex items-center w-full max-w-xl mx-auto">
      {nodes.map((n, i) => (
        <React.Fragment key={n.id}>
          {i > 0 && (
            <div
              className={`pv-chain-line ${
                nodes.findIndex((x) => x.id === role) >= i ? "active" : ""
              }`}
            />
          )}
          <div className="flex flex-col items-center gap-2 shrink-0">
            <button
              className={`pv-node ${role === n.id ? "active" : ""}`}
              onClick={() => setRole(n.id)}
              aria-label={n.label}
            >
              <n.icon size={18} strokeWidth={1.75} />
            </button>
            <span className={`pv-tab ${role === n.id ? "active" : ""}`}>{n.label}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

function Seal({ result }) {
  // result: null | 'authentic' | 'fake'
  if (!result) return null;
  const authentic = result === "authentic";
  return (
    <div className="flex flex-col items-center gap-3 py-4">
      <div
        key={result}
        className="pv-seal flex items-center justify-center"
        style={{
          width: 108,
          height: 108,
          borderRadius: 999,
          border: `3px solid ${authentic ? "#3fa796" : "#c1443c"}`,
          boxShadow: `0 0 0 4px ${authentic ? "rgba(63,167,150,0.12)" : "rgba(193,68,60,0.12)"}`,
          background: "rgba(255,255,255,0.02)",
        }}
      >
        {authentic ? (
          <ShieldCheck size={44} color="#3fa796" strokeWidth={1.5} />
        ) : (
          <ShieldAlert size={44} color="#c1443c" strokeWidth={1.5} />
        )}
      </div>
      <div
        className="pv-display"
        style={{
          fontSize: "1.05rem",
          fontWeight: 600,
          color: authentic ? "#3fa796" : "#c1443c",
          letterSpacing: "0.02em",
        }}
      >
        {authentic ? "Authentic — chain of custody verified" : "No verified record found"}
      </div>
    </div>
  );
}

export default function App() {
  const [role, setRole] = useState("home");

  // shared ledger state
  const [sellers, setSellers] = useState([]);
  const [products, setProducts] = useState([]);
  // custody[sn] = { sellerCode, consumerCode }
  const [custody, setCustody] = useState({});

  // --- manufacturer form state ---
  const [sName, setSName] = useState("");
  const [sBrand, setSBrand] = useState("");
  const [sPhone, setSPhone] = useState("");
  const [sManager, setSManager] = useState("");
  const [sAddress, setSAddress] = useState("");

  const [pName, setPName] = useState("");
  const [pBrand, setPBrand] = useState("");
  const [pPrice, setPPrice] = useState("");

  const [assignSN, setAssignSN] = useState("");
  const [assignSeller, setAssignSeller] = useState("");

  // --- seller state ---
  const [activeSellerCode, setActiveSellerCode] = useState("");
  const [sellSN, setSellSN] = useState("");
  const [consumerCodeInput, setConsumerCodeInput] = useState("");

  // --- consumer state ---
  const [verifySN, setVerifySN] = useState("");
  const [verifyConsumer, setVerifyConsumer] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);
  const [historyConsumer, setHistoryConsumer] = useState("");

  function addSeller() {
    if (!sName.trim()) return;
    const code = genCode("SEL");
    setSellers((prev) => [
      ...prev,
      {
        id: prev.length,
        name: sName,
        brand: sBrand || "—",
        code,
        phone: sPhone || "—",
        manager: sManager || "—",
        address: sAddress || "—",
      },
    ]);
    setSName(""); setSBrand(""); setSPhone(""); setSManager(""); setSAddress("");
  }

  function addProduct() {
    if (!pName.trim()) return;
    const sn = genSerial();
    setProducts((prev) => [
      ...prev,
      {
        id: prev.length,
        sn,
        name: pName,
        brand: pBrand || "—",
        price: pPrice || "0",
        status: "available",
      },
    ]);
    setPName(""); setPBrand(""); setPPrice("");
  }

  function assignToSeller() {
    if (!assignSN || !assignSeller) return;
    setProducts((prev) =>
      prev.map((p) => (p.sn === assignSN ? { ...p, status: "held" } : p))
    );
    setCustody((prev) => ({ ...prev, [assignSN]: { sellerCode: assignSeller } }));
    setAssignSN(""); setAssignSeller("");
  }

  const sellerInventory = useMemo(
    () =>
      products.filter(
        (p) => custody[p.sn]?.sellerCode === activeSellerCode && p.status === "held"
      ),
    [products, custody, activeSellerCode]
  );

  const sellerSoldHistory = useMemo(
    () =>
      products.filter(
        (p) => custody[p.sn]?.sellerCode === activeSellerCode && p.status === "sold"
      ),
    [products, custody, activeSellerCode]
  );

  function completeSale() {
    if (!sellSN || !consumerCodeInput || !activeSellerCode) return;
    const record = custody[sellSN];
    if (!record || record.sellerCode !== activeSellerCode) return;
    setProducts((prev) =>
      prev.map((p) => (p.sn === sellSN ? { ...p, status: "sold" } : p))
    );
    setCustody((prev) => ({
      ...prev,
      [sellSN]: { ...prev[sellSN], consumerCode: consumerCodeInput },
    }));
    setSellSN(""); setConsumerCodeInput("");
  }

  function verifyProduct() {
    const record = custody[verifySN.trim()];
    if (record && record.consumerCode === verifyConsumer.trim() && verifyConsumer.trim() !== "") {
      setVerifyResult("authentic");
    } else {
      setVerifyResult("fake");
    }
  }

  const purchaseHistory = useMemo(() => {
    if (!historyConsumer.trim()) return [];
    return Object.entries(custody)
      .filter(([, v]) => v.consumerCode === historyConsumer.trim())
      .map(([sn, v]) => {
        const p = products.find((x) => x.sn === sn);
        return { sn, sellerCode: v.sellerCode, product: p };
      });
  }, [custody, products, historyConsumer]);

  return (
    <div className="pv-root pv-noise">
      <style>{STYLE}</style>

      {/* header */}
      <header className="border-b" style={{ borderColor: "#2a3352" }}>
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between flex-wrap gap-4">
          <button
            onClick={() => setRole("home")}
            className="flex items-center gap-2"
            style={{ background: "none", border: "none", cursor: "pointer" }}
          >
            <Link2 size={20} color="#c9a227" strokeWidth={1.75} />
            <span className="pv-display" style={{ fontSize: "1.15rem", fontWeight: 600, color: "#e9e7de" }}>
              PROVENANCE
            </span>
          </button>
          <ChainNav role={role} setRole={setRole} />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {role === "home" && (
          <section>
            <div className="max-w-2xl">
              <span className="pv-label">Fake product identification · built on blockchain</span>
              <h1 className="pv-display" style={{ fontSize: "2.4rem", lineHeight: 1.15, fontWeight: 600, margin: "0.6rem 0 1rem" }}>
                A ledger a counterfeit can't forge.
              </h1>
              <p style={{ color: "#8993a8", fontSize: "0.95rem", lineHeight: 1.65 }}>
                Every product is registered on-chain by its manufacturer, handed to a seller,
                then sold to a named consumer. Each transfer is recorded immutably, so anyone
                holding a product can verify — in one query — whether it genuinely passed
                through that chain of custody, or whether no such record exists at all.
              </p>
              <div className="flex gap-3 mt-6 flex-wrap">
                <button className="pv-btn pv-btn-gold" onClick={() => setRole("manufacturer")}>
                  <Factory size={16} /> Register a product
                </button>
                <button className="pv-btn" onClick={() => setRole("consumer")}>
                  <Fingerprint size={16} /> Verify a product
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mt-12">
              {[
                { icon: Factory, title: "Manufacturer", body: "Registers products and authorised sellers, then assigns stock to sellers on-chain." },
                { icon: Store, title: "Seller", body: "Holds assigned inventory and records each retail sale against a consumer code." },
                { icon: UserRound, title: "Consumer", body: "Verifies a product's serial number against the recorded sale before trusting it." },
              ].map((c) => (
                <div key={c.title} className="pv-card p-5">
                  <c.icon size={20} color="#c9a227" strokeWidth={1.6} />
                  <div className="pv-display" style={{ fontSize: "1rem", fontWeight: 600, margin: "0.6rem 0 0.35rem" }}>
                    {c.title}
                  </div>
                  <div style={{ color: "#8993a8", fontSize: "0.82rem", lineHeight: 1.55 }}>{c.body}</div>
                </div>
              ))}
            </div>

            <div className="pv-card p-6 mt-6 flex flex-col items-center">
              <span className="pv-label">Live demo — verification seal</span>
              <Seal result="authentic" />
              <p style={{ color: "#8993a8", fontSize: "0.78rem", textAlign: "center", maxWidth: 380 }}>
                This is what a consumer sees the instant a serial number and consumer code
                match a genuine sale recorded on-chain.
              </p>
            </div>
          </section>
        )}

        {role === "manufacturer" && (
          <section className="grid md:grid-cols-2 gap-6">
            <div className="pv-card p-5">
              <div className="flex items-center gap-2 mb-4">
                <Users size={16} color="#c9a227" />
                <span className="pv-label" style={{ margin: 0 }}>Register a seller</span>
              </div>
              <div className="grid gap-3">
                <div>
                  <label className="pv-label">Seller / shop name</label>
                  <input className="pv-input" value={sName} onChange={(e) => setSName(e.target.value)} placeholder="e.g. Lekki Electronics Hub" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="pv-label">Brand</label>
                    <input className="pv-input" value={sBrand} onChange={(e) => setSBrand(e.target.value)} placeholder="Optional" />
                  </div>
                  <div>
                    <label className="pv-label">Phone</label>
                    <input className="pv-input" value={sPhone} onChange={(e) => setSPhone(e.target.value)} placeholder="Optional" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="pv-label">Manager</label>
                    <input className="pv-input" value={sManager} onChange={(e) => setSManager(e.target.value)} placeholder="Optional" />
                  </div>
                  <div>
                    <label className="pv-label">Address</label>
                    <input className="pv-input" value={sAddress} onChange={(e) => setSAddress(e.target.value)} placeholder="Optional" />
                  </div>
                </div>
                <button className="pv-btn pv-btn-gold justify-center mt-1" onClick={addSeller}>
                  <PackagePlus size={16} /> Add seller to chain
                </button>
              </div>
            </div>

            <div className="pv-card p-5">
              <div className="flex items-center gap-2 mb-4">
                <PackagePlus size={16} color="#c9a227" />
                <span className="pv-label" style={{ margin: 0 }}>Register a product</span>
              </div>
              <div className="grid gap-3">
                <div>
                  <label className="pv-label">Product name</label>
                  <input className="pv-input" value={pName} onChange={(e) => setPName(e.target.value)} placeholder="e.g. Vero Leather Wallet" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="pv-label">Brand</label>
                    <input className="pv-input" value={pBrand} onChange={(e) => setPBrand(e.target.value)} placeholder="Optional" />
                  </div>
                  <div>
                    <label className="pv-label">Price (₦)</label>
                    <input className="pv-input" value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="Optional" />
                  </div>
                </div>
                <button className="pv-btn pv-btn-gold justify-center mt-1" onClick={addProduct}>
                  <PackagePlus size={16} /> Mint product record
                </button>
              </div>
            </div>

            <div className="pv-card p-5 md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <ArrowRightCircle size={16} color="#c9a227" />
                <span className="pv-label" style={{ margin: 0 }}>Assign product to seller</span>
              </div>
              <div className="flex flex-wrap gap-3 items-end">
                <div style={{ minWidth: 220 }}>
                  <label className="pv-label">Product (available)</label>
                  <select className="pv-input" value={assignSN} onChange={(e) => setAssignSN(e.target.value)}>
                    <option value="">Select serial number</option>
                    {products.filter((p) => p.status === "available").map((p) => (
                      <option key={p.sn} value={p.sn}>{p.sn} — {p.name}</option>
                    ))}
                  </select>
                </div>
                <div style={{ minWidth: 220 }}>
                  <label className="pv-label">Seller</label>
                  <select className="pv-input" value={assignSeller} onChange={(e) => setAssignSeller(e.target.value)}>
                    <option value="">Select seller</option>
                    {sellers.map((s) => (
                      <option key={s.code} value={s.code}>{s.code} — {s.name}</option>
                    ))}
                  </select>
                </div>
                <button className="pv-btn pv-btn-gold" onClick={assignToSeller} disabled={!assignSN || !assignSeller}>
                  Transfer custody
                </button>
              </div>
            </div>

            <div className="pv-card p-5 md:col-span-2 overflow-x-auto pv-scrollbar">
              <span className="pv-label">All products</span>
              <table className="pv-table">
                <thead>
                  <tr><th>SN</th><th>Name</th><th>Brand</th><th>Price</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {products.length === 0 && (
                    <tr><td colSpan={5} style={{ color: "#8993a8" }}>No products registered yet.</td></tr>
                  )}
                  {products.map((p) => (
                    <tr key={p.sn}>
                      <td className="pv-mono">{p.sn}</td>
                      <td>{p.name}</td>
                      <td>{p.brand}</td>
                      <td>{p.price !== "0" ? `₦${p.price}` : "—"}</td>
                      <td>
                        <span className={`pv-pill ${p.status === "available" ? "pv-pill-available" : p.status === "held" ? "pv-pill-held" : "pv-pill-sold"}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pv-card p-5 md:col-span-2 overflow-x-auto pv-scrollbar">
              <span className="pv-label">All sellers</span>
              <table className="pv-table">
                <thead>
                  <tr><th>Code</th><th>Name</th><th>Brand</th><th>Manager</th><th>Address</th></tr>
                </thead>
                <tbody>
                  {sellers.length === 0 && (
                    <tr><td colSpan={5} style={{ color: "#8993a8" }}>No sellers registered yet.</td></tr>
                  )}
                  {sellers.map((s) => (
                    <tr key={s.code}>
                      <td className="pv-mono">{s.code}</td>
                      <td>{s.name}</td>
                      <td>{s.brand}</td>
                      <td>{s.manager}</td>
                      <td>{s.address}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {role === "seller" && (
          <section className="grid gap-6">
            <div className="pv-card p-5">
              <span className="pv-label">You are signed in as</span>
              <select className="pv-input" style={{ maxWidth: 340 }} value={activeSellerCode} onChange={(e) => setActiveSellerCode(e.target.value)}>
                <option value="">Select your seller code</option>
                {sellers.map((s) => (
                  <option key={s.code} value={s.code}>{s.code} — {s.name}</option>
                ))}
              </select>
              {sellers.length === 0 && (
                <p style={{ color: "#8993a8", fontSize: "0.8rem", marginTop: "0.6rem" }}>
                  No sellers exist yet — register one from the Manufacturer view first.
                </p>
              )}
            </div>

            {activeSellerCode && (
              <>
                <div className="pv-card p-5 overflow-x-auto pv-scrollbar">
                  <div className="flex items-center gap-2 mb-3">
                    <Store size={16} color="#c9a227" />
                    <span className="pv-label" style={{ margin: 0 }}>Inventory awaiting sale</span>
                  </div>
                  <table className="pv-table">
                    <thead><tr><th>SN</th><th>Name</th><th>Brand</th><th>Price</th></tr></thead>
                    <tbody>
                      {sellerInventory.length === 0 && (
                        <tr><td colSpan={4} style={{ color: "#8993a8" }}>No stock currently held.</td></tr>
                      )}
                      {sellerInventory.map((p) => (
                        <tr key={p.sn}>
                          <td className="pv-mono">{p.sn}</td>
                          <td>{p.name}</td>
                          <td>{p.brand}</td>
                          <td>{p.price !== "0" ? `₦${p.price}` : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pv-card p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <ArrowRightCircle size={16} color="#c9a227" />
                    <span className="pv-label" style={{ margin: 0 }}>Record a sale to consumer</span>
                  </div>
                  <div className="flex flex-wrap gap-3 items-end">
                    <div style={{ minWidth: 220 }}>
                      <label className="pv-label">Product</label>
                      <select className="pv-input" value={sellSN} onChange={(e) => setSellSN(e.target.value)}>
                        <option value="">Select serial number</option>
                        {sellerInventory.map((p) => (
                          <option key={p.sn} value={p.sn}>{p.sn} — {p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div style={{ minWidth: 220 }}>
                      <label className="pv-label">Consumer code</label>
                      <input className="pv-input" value={consumerCodeInput} onChange={(e) => setConsumerCodeInput(e.target.value)} placeholder="e.g. buyer's phone or ID" />
                    </div>
                    <button className="pv-btn pv-btn-gold" onClick={completeSale} disabled={!sellSN || !consumerCodeInput}>
                      Complete sale
                    </button>
                  </div>
                </div>

                <div className="pv-card p-5 overflow-x-auto pv-scrollbar">
                  <div className="flex items-center gap-2 mb-3">
                    <History size={16} color="#c9a227" />
                    <span className="pv-label" style={{ margin: 0 }}>Sales recorded by you</span>
                  </div>
                  <table className="pv-table">
                    <thead><tr><th>SN</th><th>Name</th><th>Consumer code</th></tr></thead>
                    <tbody>
                      {sellerSoldHistory.length === 0 && (
                        <tr><td colSpan={3} style={{ color: "#8993a8" }}>No sales recorded yet.</td></tr>
                      )}
                      {sellerSoldHistory.map((p) => (
                        <tr key={p.sn}>
                          <td className="pv-mono">{p.sn}</td>
                          <td>{p.name}</td>
                          <td className="pv-mono">{custody[p.sn]?.consumerCode}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        )}

        {role === "consumer" && (
          <section className="grid gap-6">
            <div className="pv-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <Fingerprint size={16} color="#c9a227" />
                <span className="pv-label" style={{ margin: 0 }}>Verify a product</span>
              </div>
              <div className="flex flex-wrap gap-3 items-end">
                <div style={{ minWidth: 220 }}>
                  <label className="pv-label">Serial number</label>
                  <input className="pv-input pv-mono" value={verifySN} onChange={(e) => setVerifySN(e.target.value)} placeholder="SN-XXXX-XXXX" />
                </div>
                <div style={{ minWidth: 220 }}>
                  <label className="pv-label">Your consumer code</label>
                  <input className="pv-input" value={verifyConsumer} onChange={(e) => setVerifyConsumer(e.target.value)} placeholder="Code given at purchase" />
                </div>
                <button className="pv-btn pv-btn-gold" onClick={verifyProduct} disabled={!verifySN || !verifyConsumer}>
                  Verify
                </button>
              </div>
              <Seal result={verifyResult} />
            </div>

            <div className="pv-card p-5 overflow-x-auto pv-scrollbar">
              <div className="flex items-center gap-2 mb-3">
                <History size={16} color="#c9a227" />
                <span className="pv-label" style={{ margin: 0 }}>My purchase history</span>
              </div>
              <input
                className="pv-input"
                style={{ maxWidth: 320, marginBottom: "0.9rem" }}
                value={historyConsumer}
                onChange={(e) => setHistoryConsumer(e.target.value)}
                placeholder="Enter your consumer code"
              />
              <table className="pv-table">
                <thead><tr><th>SN</th><th>Product</th><th>Sold by</th></tr></thead>
                <tbody>
                  {historyConsumer && purchaseHistory.length === 0 && (
                    <tr><td colSpan={3} style={{ color: "#8993a8" }}>No purchases found for this code.</td></tr>
                  )}
                  {purchaseHistory.map((h) => (
                    <tr key={h.sn}>
                      <td className="pv-mono">{h.sn}</td>
                      <td>{h.product?.name || "—"}</td>
                      <td className="pv-mono">{h.sellerCode}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      <footer className="max-w-5xl mx-auto px-6 py-8" style={{ color: "#8993a8", fontSize: "0.72rem" }}>
        Demo ledger — state lives in this session only, standing in for the on-chain
        Migrations/product contracts from the original Solidity + web3.js build.
      </footer>
    </div>
  );
}
