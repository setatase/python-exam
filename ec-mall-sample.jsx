import { useState, useEffect } from "react";

// ─── 初期データ ────────────────────────────────────────────────
const INITIAL_STORES = [
  { id: 1, name: "ファッションストアA", owner: "store_a", status: "active", category: "ファッション" },
  { id: 2, name: "雑貨ショップB",       owner: "store_b", status: "active", category: "雑貨" },
  { id: 3, name: "食品マーケットC",     owner: "store_c", status: "pending", category: "食品" },
];

const INITIAL_PRODUCTS = [
  { id: 1, storeId: 1, name: "コットンTシャツ",   price: 2980, stock: 50, status: "active",  category: "トップス", description: "柔らかいコットン素材のTシャツ" },
  { id: 2, storeId: 1, name: "デニムジーンズ",    price: 7800, stock: 30, status: "active",  category: "ボトムス", description: "スリムフィットのデニム" },
  { id: 3, storeId: 2, name: "アロマキャンドル",  price: 1500, stock: 20, status: "active",  category: "インテリア", description: "天然素材のアロマキャンドル" },
  { id: 4, storeId: 2, name: "竹製トレイ",        price: 3200, stock: 15, status: "inactive", category: "キッチン", description: "環境に優しい竹製トレイ" },
  { id: 5, storeId: 1, name: "リネンシャツ",      price: 5400, stock: 25, status: "active",  category: "トップス", description: "通気性の良いリネンシャツ" },
];

const INITIAL_ORDERS = [
  { id: 1001, storeId: 1, productId: 1, productName: "コットンTシャツ",  customerName: "田中 太郎", qty: 2, unitPrice: 2980, status: "delivered", date: "2025-06-01" },
  { id: 1002, storeId: 2, productId: 3, productName: "アロマキャンドル", customerName: "鈴木 花子", qty: 1, unitPrice: 1500, status: "shipped",   date: "2025-06-10" },
  { id: 1003, storeId: 1, productId: 2, productName: "デニムジーンズ",   customerName: "佐藤 次郎", qty: 1, unitPrice: 7800, status: "pending",   date: "2025-06-15" },
  { id: 1004, storeId: 2, productId: 3, productName: "アロマキャンドル", customerName: "山田 美咲", qty: 3, unitPrice: 1500, status: "processing", date: "2025-06-18" },
  { id: 1005, storeId: 1, productId: 5, productName: "リネンシャツ",     customerName: "伊藤 健", qty: 1, unitPrice: 5400, status: "pending",   date: "2025-06-20" },
];

// ─── 定数 ──────────────────────────────────────────────────────
const USERS = {
  admin:   { id: "admin",   role: "admin",   name: "モール管理者",       storeId: null },
  store_a: { id: "store_a", role: "store",   name: "ファッションストアA", storeId: 1 },
  store_b: { id: "store_b", role: "store",   name: "雑貨ショップB",       storeId: 2 },
};

const ORDER_STATUS_LABEL = { pending: "受付中", processing: "処理中", shipped: "発送済", delivered: "配達済", cancelled: "キャンセル" };
const ORDER_STATUS_COLOR = { pending: "#f59e0b", processing: "#3b82f6", shipped: "#8b5cf6", delivered: "#10b981", cancelled: "#ef4444" };
const STORE_STATUS_LABEL = { active: "公開中", pending: "審査中", suspended: "停止中" };

// ─── CSS ───────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Inter:wght@400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy:   #1e2d40;
    --teal:   #0d9488;
    --teal-l: #ccfbf1;
    --amber:  #f59e0b;
    --red:    #ef4444;
    --gray50: #f8fafc;
    --gray100:#f1f5f9;
    --gray200:#e2e8f0;
    --gray400:#94a3b8;
    --gray600:#475569;
    --gray800:#1e293b;
    --white:  #ffffff;
    --shadow: 0 1px 3px rgba(0,0,0,.1), 0 1px 2px rgba(0,0,0,.06);
    --shadow-md: 0 4px 6px rgba(0,0,0,.07), 0 2px 4px rgba(0,0,0,.06);
  }

  body { font-family: 'Noto Sans JP', sans-serif; background: var(--gray50); color: var(--gray800); font-size: 14px; }

  /* ── Layout ── */
  .app { display: flex; flex-direction: column; min-height: 100vh; }
  .topbar { background: var(--navy); color: var(--white); padding: 0 24px; height: 56px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100; }
  .topbar-brand { font-size: 18px; font-weight: 700; letter-spacing: .02em; display: flex; align-items: center; gap: 8px; }
  .topbar-brand span { color: var(--teal); }
  .topbar-right { display: flex; align-items: center; gap: 12px; font-size: 13px; }
  .role-badge { background: rgba(255,255,255,.15); border-radius: 20px; padding: 3px 10px; font-size: 12px; }
  .main { display: flex; flex: 1; }
  .sidebar { width: 220px; background: var(--white); border-right: 1px solid var(--gray200); padding: 16px 0; position: sticky; top: 56px; height: calc(100vh - 56px); overflow-y: auto; flex-shrink: 0; }
  .sidebar-section { padding: 8px 16px 4px; font-size: 11px; font-weight: 700; color: var(--gray400); letter-spacing: .08em; text-transform: uppercase; }
  .nav-item { display: flex; align-items: center; gap: 10px; padding: 9px 20px; cursor: pointer; color: var(--gray600); font-size: 13px; font-weight: 500; transition: all .15s; border-left: 3px solid transparent; }
  .nav-item:hover { background: var(--gray50); color: var(--gray800); }
  .nav-item.active { background: var(--teal-l); color: var(--teal); border-left-color: var(--teal); font-weight: 700; }
  .nav-icon { font-size: 16px; width: 20px; text-align: center; }
  .content { flex: 1; padding: 28px 32px; overflow-x: hidden; }

  /* ── Cards / Panels ── */
  .page-title { font-size: 22px; font-weight: 700; color: var(--navy); margin-bottom: 20px; }
  .card { background: var(--white); border-radius: 10px; box-shadow: var(--shadow); padding: 20px; margin-bottom: 16px; }
  .card-title { font-size: 15px; font-weight: 700; margin-bottom: 14px; color: var(--navy); }
  .stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 14px; margin-bottom: 20px; }
  .stat-card { background: var(--white); border-radius: 10px; padding: 18px 20px; box-shadow: var(--shadow); border-top: 3px solid var(--teal); }
  .stat-label { font-size: 12px; color: var(--gray400); font-weight: 600; margin-bottom: 6px; text-transform: uppercase; letter-spacing: .05em; }
  .stat-value { font-size: 28px; font-weight: 700; color: var(--navy); font-family: 'Inter', sans-serif; }
  .stat-sub { font-size: 12px; color: var(--gray400); margin-top: 2px; }

  /* ── Table ── */
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { background: var(--gray50); color: var(--gray600); font-weight: 600; padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--gray200); white-space: nowrap; font-size: 12px; letter-spacing: .03em; }
  td { padding: 11px 12px; border-bottom: 1px solid var(--gray100); vertical-align: middle; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: var(--gray50); }

  /* ── Badges ── */
  .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 700; }
  .badge-green  { background: #d1fae5; color: #065f46; }
  .badge-yellow { background: #fef3c7; color: #92400e; }
  .badge-blue   { background: #dbeafe; color: #1e40af; }
  .badge-purple { background: #ede9fe; color: #5b21b6; }
  .badge-red    { background: #fee2e2; color: #991b1b; }
  .badge-gray   { background: var(--gray200); color: var(--gray600); }

  /* ── Buttons ── */
  .btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; border: none; transition: all .15s; font-family: inherit; }
  .btn-primary { background: var(--teal); color: var(--white); }
  .btn-primary:hover { background: #0f766e; }
  .btn-danger  { background: var(--red); color: var(--white); }
  .btn-danger:hover { background: #dc2626; }
  .btn-ghost   { background: transparent; color: var(--gray600); border: 1px solid var(--gray200); }
  .btn-ghost:hover { background: var(--gray50); }
  .btn-sm { padding: 4px 10px; font-size: 12px; }
  .btn-group { display: flex; gap: 8px; flex-wrap: wrap; }

  /* ── Forms ── */
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .form-group { display: flex; flex-direction: column; gap: 5px; }
  .form-group.full { grid-column: 1 / -1; }
  label { font-size: 12px; font-weight: 600; color: var(--gray600); }
  input, select, textarea { border: 1px solid var(--gray200); border-radius: 6px; padding: 8px 10px; font-size: 13px; font-family: inherit; color: var(--gray800); width: 100%; transition: border-color .15s; background: var(--white); }
  input:focus, select:focus, textarea:focus { outline: none; border-color: var(--teal); box-shadow: 0 0 0 3px rgba(13,148,136,.1); }
  textarea { resize: vertical; min-height: 70px; }

  /* ── Modal ── */
  .modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .modal { background: var(--white); border-radius: 12px; padding: 24px; width: 100%; max-width: 560px; box-shadow: 0 20px 60px rgba(0,0,0,.2); }
  .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
  .modal-title { font-size: 17px; font-weight: 700; color: var(--navy); }
  .modal-close { background: none; border: none; font-size: 20px; cursor: pointer; color: var(--gray400); }
  .modal-footer { display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px; }

  /* ── Login ── */
  .login-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, var(--navy) 0%, #2d4a6e 100%); }
  .login-card { background: var(--white); border-radius: 16px; padding: 40px; width: 360px; box-shadow: 0 20px 60px rgba(0,0,0,.3); }
  .login-title { font-size: 22px; font-weight: 700; color: var(--navy); margin-bottom: 4px; }
  .login-sub { font-size: 13px; color: var(--gray400); margin-bottom: 24px; }
  .login-options { display: flex; flex-direction: column; gap: 10px; }
  .login-option { padding: 14px 16px; border: 2px solid var(--gray200); border-radius: 10px; cursor: pointer; transition: all .15s; }
  .login-option:hover { border-color: var(--teal); background: var(--teal-l); }
  .login-option-name { font-weight: 700; font-size: 14px; color: var(--navy); }
  .login-option-role { font-size: 12px; color: var(--gray400); margin-top: 2px; }

  /* ── AI Chat ── */
  .ai-panel { position: fixed; bottom: 20px; right: 20px; z-index: 150; }
  .ai-toggle { width: 52px; height: 52px; border-radius: 50%; background: var(--teal); color: var(--white); border: none; font-size: 22px; cursor: pointer; box-shadow: var(--shadow-md); display: flex; align-items: center; justify-content: center; }
  .ai-chat { position: absolute; bottom: 64px; right: 0; width: 360px; background: var(--white); border-radius: 14px; box-shadow: 0 8px 30px rgba(0,0,0,.15); display: flex; flex-direction: column; max-height: 480px; border: 1px solid var(--gray200); }
  .ai-chat-header { padding: 14px 16px; background: var(--navy); border-radius: 14px 14px 0 0; color: var(--white); font-weight: 700; font-size: 14px; }
  .ai-messages { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
  .ai-msg { padding: 9px 12px; border-radius: 10px; font-size: 13px; line-height: 1.55; max-width: 90%; white-space: pre-wrap; }
  .ai-msg.user { background: var(--teal); color: var(--white); align-self: flex-end; border-radius: 10px 10px 2px 10px; }
  .ai-msg.ai   { background: var(--gray100); color: var(--gray800); align-self: flex-start; border-radius: 10px 10px 10px 2px; }
  .ai-input-row { display: flex; gap: 8px; padding: 10px; border-top: 1px solid var(--gray200); }
  .ai-input { flex: 1; border: 1px solid var(--gray200); border-radius: 8px; padding: 8px 10px; font-size: 13px; font-family: inherit; }
  .ai-send { background: var(--teal); color: var(--white); border: none; border-radius: 8px; padding: 0 14px; cursor: pointer; font-size: 16px; }

  /* ── Misc ── */
  .toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 8px; }
  .search-input { border: 1px solid var(--gray200); border-radius: 6px; padding: 7px 12px; font-size: 13px; font-family: inherit; width: 220px; }
  .empty { text-align: center; padding: 40px; color: var(--gray400); }
  .divider { border: none; border-top: 1px solid var(--gray200); margin: 16px 0; }
  .text-right { text-align: right; }
  .text-muted { color: var(--gray400); font-size: 12px; }
  .alert { padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 14px; }
  .alert-success { background: #d1fae5; color: #065f46; border: 1px solid #a7f3d0; }
  .alert-error   { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
`;

// ─── ヘルパー ──────────────────────────────────────────────────
const fmt = (n) => `¥${Number(n).toLocaleString()}`;
const today = () => new Date().toISOString().slice(0, 10);

const statusBadge = (s) => {
  const map = { active:"green", pending:"yellow", processing:"blue", shipped:"purple", delivered:"green", cancelled:"red", inactive:"gray", suspended:"red" };
  return <span className={`badge badge-${map[s] || "gray"}`}>{ORDER_STATUS_LABEL[s] || STORE_STATUS_LABEL[s] || s}</span>;
};

// ─── サブコンポーネント ────────────────────────────────────────

function Modal({ title, onClose, children, footer }) {
  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        {children}
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

// ─── ページ：ダッシュボード ────────────────────────────────────
function Dashboard({ user, stores, products, orders }) {
  const myOrders   = user.role === "admin" ? orders : orders.filter(o => o.storeId === user.storeId);
  const myProducts = user.role === "admin" ? products : products.filter(p => p.storeId === user.storeId);
  const sales = myOrders.filter(o => o.status !== "cancelled").reduce((s, o) => s + o.qty * o.unitPrice, 0);

  const recentOrders = [...myOrders].sort((a,b) => b.id - a.id).slice(0, 5);

  return (
    <div>
      <h1 className="page-title">ダッシュボード</h1>
      <div className="stats-grid">
        {user.role === "admin" && <div className="stat-card"><div className="stat-label">出店ストア数</div><div className="stat-value">{stores.length}</div><div className="stat-sub">公開中: {stores.filter(s=>s.status==="active").length}</div></div>}
        <div className="stat-card"><div className="stat-label">商品数</div><div className="stat-value">{myProducts.length}</div><div className="stat-sub">公開中: {myProducts.filter(p=>p.status==="active").length}</div></div>
        <div className="stat-card"><div className="stat-label">受注数</div><div className="stat-value">{myOrders.length}</div><div className="stat-sub">未処理: {myOrders.filter(o=>o.status==="pending").length}</div></div>
        <div className="stat-card"><div className="stat-label">売上合計</div><div className="stat-value" style={{fontSize:22}}>{fmt(sales)}</div><div className="stat-sub">キャンセル除く</div></div>
      </div>

      <div className="card">
        <div className="card-title">📋 最近の注文</div>
        {recentOrders.length === 0 ? <p className="empty">注文がありません</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>注文番号</th><th>商品名</th><th>顧客</th><th>金額</th><th>状態</th><th>日付</th></tr></thead>
              <tbody>
                {recentOrders.map(o => (
                  <tr key={o.id}>
                    <td><strong>#{o.id}</strong></td>
                    <td>{o.productName}</td>
                    <td>{o.customerName}</td>
                    <td className="text-right">{fmt(o.qty * o.unitPrice)}</td>
                    <td>{statusBadge(o.status)}</td>
                    <td className="text-muted">{o.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ページ：ストア管理（管理者のみ）──────────────────────────
function StoreManagement({ stores, setStores }) {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | "add" | store object

  const filtered = stores.filter(s => s.name.includes(search) || s.category.includes(search));

  const save = (form) => {
    if (modal === "add") {
      setStores(prev => [...prev, { id: Date.now(), ...form }]);
    } else {
      setStores(prev => prev.map(s => s.id === modal.id ? { ...s, ...form } : s));
    }
    setModal(null);
  };

  const remove = (id) => {
    if (window.confirm("このストアを削除しますか？")) setStores(prev => prev.filter(s => s.id !== id));
  };

  const toggleStatus = (store) => {
    const next = store.status === "active" ? "suspended" : "active";
    setStores(prev => prev.map(s => s.id === store.id ? { ...s, status: next } : s));
  };

  return (
    <div>
      <h1 className="page-title">ストア管理</h1>
      <div className="card">
        <div className="toolbar">
          <input className="search-input" placeholder="ストア名・カテゴリで検索" value={search} onChange={e=>setSearch(e.target.value)} />
          <button className="btn btn-primary" onClick={() => setModal("add")}>＋ ストアを追加</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>ストア名</th><th>カテゴリ</th><th>ステータス</th><th>操作</th></tr></thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td className="text-muted">{s.id}</td>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.category}</td>
                  <td>{statusBadge(s.status)}</td>
                  <td>
                    <div className="btn-group">
                      <button className="btn btn-ghost btn-sm" onClick={() => setModal(s)}>編集</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => toggleStatus(s)}>{s.status === "active" ? "停止" : "公開"}</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(s.id)}>削除</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modal && <StoreModal store={modal === "add" ? null : modal} onClose={() => setModal(null)} onSave={save} />}
    </div>
  );
}

function StoreModal({ store, onClose, onSave }) {
  const [form, setForm] = useState({ name: store?.name||"", category: store?.category||"", status: store?.status||"active" });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <Modal title={store ? "ストアを編集" : "ストアを追加"} onClose={onClose}
      footer={<><button className="btn btn-ghost" onClick={onClose}>キャンセル</button><button className="btn btn-primary" onClick={()=>onSave(form)}>保存</button></>}>
      <div className="form-grid">
        <div className="form-group full"><label>ストア名</label><input value={form.name} onChange={e=>set("name",e.target.value)} /></div>
        <div className="form-group"><label>カテゴリ</label><input value={form.category} onChange={e=>set("category",e.target.value)} /></div>
        <div className="form-group"><label>ステータス</label>
          <select value={form.status} onChange={e=>set("status",e.target.value)}>
            <option value="active">公開中</option><option value="pending">審査中</option><option value="suspended">停止中</option>
          </select>
        </div>
      </div>
    </Modal>
  );
}

// ─── ページ：商品管理 ──────────────────────────────────────────
function ProductManagement({ user, stores, products, setProducts }) {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [alert, setAlert] = useState(null);

  const myProducts = user.role === "admin" ? products : products.filter(p => p.storeId === user.storeId);
  const filtered   = myProducts.filter(p => p.name.includes(search) || p.category.includes(search));
  const storeName  = (id) => stores.find(s=>s.id===id)?.name || "不明";

  const save = (form) => {
    if (modal === "add") {
      setProducts(prev => [...prev, { id: Date.now(), storeId: user.storeId || Number(form.storeId), ...form }]);
      setAlert({ type:"success", msg:"商品を追加しました" });
    } else {
      setProducts(prev => prev.map(p => p.id === modal.id ? { ...p, ...form } : p));
      setAlert({ type:"success", msg:"商品を更新しました" });
    }
    setModal(null);
    setTimeout(() => setAlert(null), 3000);
  };

  const remove = (id) => {
    if (window.confirm("この商品を削除しますか？")) {
      setProducts(prev => prev.filter(p => p.id !== id));
      setAlert({ type:"success", msg:"商品を削除しました" });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const toggle = (p) => setProducts(prev => prev.map(x => x.id===p.id ? {...x, status: x.status==="active"?"inactive":"active"} : x));

  return (
    <div>
      <h1 className="page-title">商品管理</h1>
      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}
      <div className="card">
        <div className="toolbar">
          <input className="search-input" placeholder="商品名・カテゴリで検索" value={search} onChange={e=>setSearch(e.target.value)} />
          <button className="btn btn-primary" onClick={()=>setModal("add")}>＋ 商品を追加</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {user.role==="admin" && <th>ストア</th>}
                <th>商品名</th><th>カテゴリ</th><th>価格</th><th>在庫</th><th>状態</th><th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  {user.role==="admin" && <td className="text-muted">{storeName(p.storeId)}</td>}
                  <td><strong>{p.name}</strong><br/><span className="text-muted">{p.description}</span></td>
                  <td>{p.category}</td>
                  <td className="text-right">{fmt(p.price)}</td>
                  <td className="text-right">{p.stock}</td>
                  <td>{statusBadge(p.status)}</td>
                  <td>
                    <div className="btn-group">
                      <button className="btn btn-ghost btn-sm" onClick={()=>setModal(p)}>編集</button>
                      <button className="btn btn-ghost btn-sm" onClick={()=>toggle(p)}>{p.status==="active"?"非公開":"公開"}</button>
                      {user.role==="admin" && <button className="btn btn-danger btn-sm" onClick={()=>remove(p.id)}>削除</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length===0 && <tr><td colSpan={7} className="empty">商品がありません</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {modal && <ProductModal product={modal==="add"?null:modal} user={user} stores={stores} onClose={()=>setModal(null)} onSave={save} />}
    </div>
  );
}

function ProductModal({ product, user, stores, onClose, onSave }) {
  const [form, setForm] = useState({
    name: product?.name||"", category: product?.category||"", price: product?.price||"",
    stock: product?.stock||"", description: product?.description||"", status: product?.status||"active",
    storeId: product?.storeId || (stores[0]?.id||"")
  });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <Modal title={product?"商品を編集":"商品を追加"} onClose={onClose}
      footer={<><button className="btn btn-ghost" onClick={onClose}>キャンセル</button><button className="btn btn-primary" onClick={()=>onSave(form)}>保存</button></>}>
      <div className="form-grid">
        {user.role==="admin" && <div className="form-group full"><label>ストア</label>
          <select value={form.storeId} onChange={e=>set("storeId",Number(e.target.value))}>
            {stores.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
          </select></div>}
        <div className="form-group full"><label>商品名</label><input value={form.name} onChange={e=>set("name",e.target.value)} /></div>
        <div className="form-group"><label>カテゴリ</label><input value={form.category} onChange={e=>set("category",e.target.value)} /></div>
        <div className="form-group"><label>価格 (¥)</label><input type="number" value={form.price} onChange={e=>set("price",Number(e.target.value))} /></div>
        <div className="form-group"><label>在庫数</label><input type="number" value={form.stock} onChange={e=>set("stock",Number(e.target.value))} /></div>
        <div className="form-group"><label>ステータス</label>
          <select value={form.status} onChange={e=>set("status",e.target.value)}><option value="active">公開</option><option value="inactive">非公開</option></select></div>
        <div className="form-group full"><label>説明</label><textarea value={form.description} onChange={e=>set("description",e.target.value)} /></div>
      </div>
    </Modal>
  );
}

// ─── ページ：注文管理 ──────────────────────────────────────────
function OrderManagement({ user, stores, orders, setOrders }) {
  const [filter, setFilter] = useState("all");
  const [detail, setDetail] = useState(null);

  const myOrders = user.role==="admin" ? orders : orders.filter(o=>o.storeId===user.storeId);
  const filtered = filter==="all" ? myOrders : myOrders.filter(o=>o.status===filter);
  const storeName = (id) => stores.find(s=>s.id===id)?.name||"不明";

  const nextStatus = { pending:"processing", processing:"shipped", shipped:"delivered" };
  const advance = (order) => {
    const next = nextStatus[order.status];
    if (!next) return;
    setOrders(prev => prev.map(o => o.id===order.id ? {...o, status:next} : o));
  };
  const cancel = (order) => {
    if (window.confirm("この注文をキャンセルしますか？"))
      setOrders(prev => prev.map(o => o.id===order.id ? {...o, status:"cancelled"} : o));
  };

  const TABS = ["all","pending","processing","shipped","delivered","cancelled"];
  const TAB_LABEL = { all:"すべて", ...ORDER_STATUS_LABEL };
  const count = (s) => (s==="all" ? myOrders : myOrders.filter(o=>o.status===s)).length;

  return (
    <div>
      <h1 className="page-title">注文管理</h1>
      <div className="card">
        <div style={{display:"flex",gap:6,marginBottom:14,flexWrap:"wrap"}}>
          {TABS.map(t=>(
            <button key={t} className={`btn btn-sm ${filter===t?"btn-primary":"btn-ghost"}`} onClick={()=>setFilter(t)}>
              {TAB_LABEL[t]} ({count(t)})
            </button>
          ))}
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th>注文番号</th>
              {user.role==="admin" && <th>ストア</th>}
              <th>商品名</th><th>顧客名</th><th>数量</th><th>金額</th><th>状態</th><th>日付</th><th>操作</th>
            </tr></thead>
            <tbody>
              {filtered.map(o=>(
                <tr key={o.id}>
                  <td><button className="btn btn-ghost btn-sm" onClick={()=>setDetail(o)}>#{o.id}</button></td>
                  {user.role==="admin" && <td className="text-muted">{storeName(o.storeId)}</td>}
                  <td>{o.productName}</td>
                  <td>{o.customerName}</td>
                  <td className="text-right">{o.qty}</td>
                  <td className="text-right">{fmt(o.qty*o.unitPrice)}</td>
                  <td>{statusBadge(o.status)}</td>
                  <td className="text-muted">{o.date}</td>
                  <td>
                    <div className="btn-group">
                      {nextStatus[o.status] && <button className="btn btn-primary btn-sm" onClick={()=>advance(o)}>→ {ORDER_STATUS_LABEL[nextStatus[o.status]]}</button>}
                      {["pending","processing"].includes(o.status) && <button className="btn btn-danger btn-sm" onClick={()=>cancel(o)}>取消</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length===0 && <tr><td colSpan={9} className="empty">注文がありません</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {detail && (
        <Modal title={`注文詳細 #${detail.id}`} onClose={()=>setDetail(null)}
          footer={<button className="btn btn-ghost" onClick={()=>setDetail(null)}>閉じる</button>}>
          <table style={{width:"100%"}}>
            <tbody>
              {[["注文番号","#"+detail.id],["顧客名",detail.customerName],["商品名",detail.productName],
                ["数量",detail.qty+"個"],["単価",fmt(detail.unitPrice)],["合計",fmt(detail.qty*detail.unitPrice)],
                ["ステータス",ORDER_STATUS_LABEL[detail.status]],["注文日",detail.date]
              ].map(([k,v])=>(
                <tr key={k}><th style={{padding:"8px 0",color:"var(--gray600)",width:90}}>{k}</th><td style={{padding:"8px 0"}}>{v}</td></tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}
    </div>
  );
}

// ─── ページ：売上レポート ──────────────────────────────────────
function SalesReport({ user, stores, orders }) {
  const myOrders = user.role==="admin" ? orders : orders.filter(o=>o.storeId===user.storeId);
  const valid     = myOrders.filter(o=>o.status!=="cancelled");

  const byStore = stores.map(s => {
    const os = valid.filter(o=>o.storeId===s.id);
    return { ...s, count:os.length, sales:os.reduce((a,o)=>a+o.qty*o.unitPrice,0) };
  }).filter(s => user.role==="admin" || s.id===user.storeId);

  return (
    <div>
      <h1 className="page-title">売上レポート</h1>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-label">総売上</div><div className="stat-value" style={{fontSize:22}}>{fmt(valid.reduce((a,o)=>a+o.qty*o.unitPrice,0))}</div></div>
        <div className="stat-card"><div className="stat-label">注文件数</div><div className="stat-value">{valid.length}</div></div>
        <div className="stat-card"><div className="stat-label">平均注文額</div><div className="stat-value" style={{fontSize:22}}>{valid.length ? fmt(Math.round(valid.reduce((a,o)=>a+o.qty*o.unitPrice,0)/valid.length)) : "¥0"}</div></div>
      </div>
      {user.role==="admin" && (
        <div className="card">
          <div className="card-title">📊 ストア別売上</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>ストア名</th><th>カテゴリ</th><th className="text-right">注文数</th><th className="text-right">売上</th></tr></thead>
              <tbody>
                {byStore.sort((a,b)=>b.sales-a.sales).map(s=>(
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.category}</td>
                    <td className="text-right">{s.count}</td>
                    <td className="text-right"><strong>{fmt(s.sales)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── AIチャット ───────────────────────────────────────────────
function AIChat({ user, stores, products, orders }) {
  const [open, setOpen]     = useState(false);
  const [msgs, setMsgs]     = useState([{ role:"ai", text:"こんにちは！ECモールについて何でもご質問ください。\n例：「未処理の注文を教えて」「売上上位の商品は？」" }]);
  const [input, setInput]   = useState("");
  const [loading, setLoading] = useState(false);

  const context = JSON.stringify({
    role: user.role, storeName: user.name,
    stores: user.role==="admin" ? stores : stores.filter(s=>s.id===user.storeId),
    products: (user.role==="admin" ? products : products.filter(p=>p.storeId===user.storeId)).slice(0,20),
    orders: (user.role==="admin" ? orders : orders.filter(o=>o.storeId===user.storeId)).slice(0,20),
  });

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMsgs(m => [...m, { role:"user", text:userMsg }]);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-6", max_tokens:600,
          system:`あなたはECモールの${user.role==="admin"?"管理者":"ストア担当者"}向けAIアシスタントです。\n以下のシステムデータを参照して質問に答えてください。\nデータ:${context}`,
          messages: [
            ...msgs.filter(m=>m.role!=="ai").map(m=>({ role:"user", content:m.text })),
            { role:"user", content:userMsg }
          ]
        })
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || "回答を取得できませんでした";
      setMsgs(m => [...m, { role:"ai", text }]);
    } catch {
      setMsgs(m => [...m, { role:"ai", text:"エラーが発生しました。しばらくしてから再試行してください。" }]);
    }
    setLoading(false);
  };

  return (
    <div className="ai-panel">
      {open && (
        <div className="ai-chat">
          <div className="ai-chat-header">🤖 AIアシスタント</div>
          <div className="ai-messages" id="ai-msgs">
            {msgs.map((m,i)=><div key={i} className={`ai-msg ${m.role}`}>{m.text}</div>)}
            {loading && <div className="ai-msg ai">考え中…</div>}
          </div>
          <div className="ai-input-row">
            <input className="ai-input" value={input} onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&send()} placeholder="質問を入力…" />
            <button className="ai-send" onClick={send}>➤</button>
          </div>
        </div>
      )}
      <button className="ai-toggle" onClick={()=>setOpen(o=>!o)}>{open?"✕":"🤖"}</button>
    </div>
  );
}

// ─── ログイン画面 ──────────────────────────────────────────────
function Login({ onLogin }) {
  return (
    <div className="login-wrap">
      <div className="login-card">
        <div style={{fontSize:36,marginBottom:12}}>🏪</div>
        <div className="login-title">ECモール管理システム</div>
        <div className="login-sub">ログインするアカウントを選択してください</div>
        <div className="login-options">
          {Object.values(USERS).map(u=>(
            <div key={u.id} className="login-option" onClick={()=>onLogin(u)}>
              <div className="login-option-name">{u.role==="admin"?"👑":"🏪"} {u.name}</div>
              <div className="login-option-role">{u.role==="admin"?"モール管理者":"出店ストア担当者"}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── メインアプリ ──────────────────────────────────────────────
export default function App() {
  const [user,     setUser]     = useState(null);
  const [page,     setPage]     = useState("dashboard");
  const [stores,   setStores]   = useState(INITIAL_STORES);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [orders,   setOrders]   = useState(INITIAL_ORDERS);

  const adminNav = [
    { id:"dashboard",  label:"ダッシュボード", icon:"📊" },
    { id:"stores",     label:"ストア管理",     icon:"🏪" },
    { id:"products",   label:"商品管理",       icon:"📦" },
    { id:"orders",     label:"注文管理",       icon:"📋" },
    { id:"sales",      label:"売上レポート",   icon:"💰" },
  ];
  const storeNav = [
    { id:"dashboard", label:"ダッシュボード", icon:"📊" },
    { id:"products",  label:"商品管理",       icon:"📦" },
    { id:"orders",    label:"注文管理",       icon:"📋" },
    { id:"sales",     label:"売上レポート",   icon:"💰" },
  ];
  const nav = user?.role === "admin" ? adminNav : storeNav;

  const renderPage = () => {
    const props = { user, stores, products, orders, setStores, setProducts, setOrders };
    switch (page) {
      case "dashboard": return <Dashboard {...props} />;
      case "stores":    return user?.role==="admin" ? <StoreManagement {...props} /> : null;
      case "products":  return <ProductManagement {...props} />;
      case "orders":    return <OrderManagement {...props} />;
      case "sales":     return <SalesReport {...props} />;
      default:          return <Dashboard {...props} />;
    }
  };

  if (!user) return (
    <>
      <style>{CSS}</style>
      <Login onLogin={(u)=>{ setUser(u); setPage("dashboard"); }} />
    </>
  );

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        <header className="topbar">
          <div className="topbar-brand">🏪 EC<span>モール</span>管理システム</div>
          <div className="topbar-right">
            <span className="role-badge">{user.role==="admin"?"👑 管理者":"🏪 ストア"}</span>
            <span>{user.name}</span>
            <button className="btn btn-ghost btn-sm" style={{color:"white",borderColor:"rgba(255,255,255,.3)"}}
              onClick={()=>{ setUser(null); setPage("dashboard"); }}>ログアウト</button>
          </div>
        </header>
        <div className="main">
          <nav className="sidebar">
            <div className="sidebar-section">メニュー</div>
            {nav.map(n=>(
              <div key={n.id} className={`nav-item ${page===n.id?"active":""}`} onClick={()=>setPage(n.id)}>
                <span className="nav-icon">{n.icon}</span>{n.label}
              </div>
            ))}
            <hr className="divider" />
            <div className="sidebar-section">システム情報</div>
            <div style={{padding:"8px 20px",fontSize:12,color:"var(--gray400)"}}>
              <div>バージョン 1.0.0</div>
              <div style={{marginTop:4}}>サンプルシステム</div>
            </div>
          </nav>
          <main className="content">{renderPage()}</main>
        </div>
      </div>
      <AIChat user={user} stores={stores} products={products} orders={orders} />
    </>
  );
}
