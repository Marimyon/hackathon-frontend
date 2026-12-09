import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [items, setItems] = useState([]);
  const [recs, setRecs] = useState([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ title: "", category: "Electronics", price: 1000, description: "" });

  const loadItems = async () => {
    const res = await fetch(`${API}/items`);
    setItems(await res.json());
  };

  useEffect(() => { loadItems(); }, []);

  const auth = async (mode) => {
    const res = await fetch(`${API}/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return setMsg(data.detail || "エラー");
    setUser(data);
    setMsg(`ログイン中: ${data.email}`);
  };

  const addItem = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, price: Number(form.price) }),
    });
    if (res.ok) {
      setForm({ title: "", category: "Electronics", price: 1000, description: "" });
      loadItems();
      setMsg("出品＆クラスタ更新完了");
    }
  };

  const buy = async (itemId) => {
    if (!user) return setMsg("購入にはログインが必要です");
    const res = await fetch(`${API}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: user.id, item_id: itemId }),
    });
    if (res.ok) setMsg(`商品ID ${itemId} を購入しました`);
  };

  const getRecs = async (itemId) => {
    const res = await fetch(`${API}/items/${itemId}/recommendations`);
    setRecs(await res.json());
  };

  return (
    <div style={{ maxWidth: 720, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h2>AI ECミニアプリ</h2>
      {msg && <p style={{ background: "#eef", padding: 8 }}>{msg}</p>}

      {!user ? (
        <div>
          <input placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button onClick={() => auth("register")}>登録</button>
          <button onClick={() => auth("login")}>ログイン</button>
        </div>
      ) : (
        <p>ユーザーID: {user.id} ({user.email})</p>
      )}

      <hr />
      <form onSubmit={addItem}>
        <h3>商品出品</h3>
        <input placeholder="商品名" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <input placeholder="カテゴリ" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
        <input type="number" placeholder="価格" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        <input placeholder="説明" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button type="submit">出品</button>
      </form>

      <hr />
      <h3>商品一覧（cluster_id = 教師なしクラスタ）</h3>
      {items.map((it) => (
        <div key={it.id} style={{ border: "1px solid #ccc", padding: 8, marginBottom: 8 }}>
          <strong>{it.title}</strong> [{it.category}] ¥{it.price} — <em>Cluster {it.cluster_id}</em>
          <p>{it.description}</p>
          <button onClick={() => buy(it.id)}>購入</button>
          <button onClick={() => getRecs(it.id)}>関連推薦（教師あり予測）</button>
        </div>
      ))}

      {recs.length > 0 && (
        <div>
          <h3>推薦商品</h3>
          {recs.map((r) => <div key={r.id}>・{r.title} (¥{r.price})</div>)}
        </div>
      )}
    </div>
  );
}