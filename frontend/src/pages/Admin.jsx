import { useEffect, useState } from "react";
import api from "../api/client";

const emptyForm = { name: "", description: "", price: "", category: "", imageUrl: "", stock: "" };
const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];

export default function Admin() {
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  function loadProducts() {
    api.get("/products").then((res) => setProducts(res.data));
  }
  function loadOrders() {
    api.get("/orders").then((res) => setOrders(res.data));
  }

  useEffect(() => {
    loadProducts();
    loadOrders();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      price: parseFloat(form.price),
      stock: parseInt(form.stock, 10),
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post("/products", payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product");
    }
  }

  function startEdit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      imageUrl: product.imageUrl,
      stock: String(product.stock),
    });
    setTab("products");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    await api.delete(`/products/${id}`);
    loadProducts();
  }

  async function handleStatusChange(orderId, status) {
    await api.put(`/orders/${orderId}/status`, { status });
    loadOrders();
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="mb-2 text-3xl font-medium text-ink">Admin dashboard</h1>
      <p className="mb-8 text-sm text-ink/50">Manage the product catalog and track incoming orders.</p>

      <div className="mb-8 flex gap-2 border-b border-line">
        {["products", "orders"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm capitalize ${
              tab === t ? "border-b-2 border-ink font-medium text-ink" : "text-ink/50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "products" && (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[380px_1fr]">
          <form onSubmit={handleSubmit} className="h-fit space-y-3 rounded-sm border border-line p-5">
            <h2 className="font-display text-lg">{editingId ? "Edit product" : "Add a product"}</h2>
            <input required placeholder="Name" className="input" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <textarea placeholder="Description" rows={3} className="input" value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <input required type="number" step="0.01" min="0" placeholder="Price" className="input"
                value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              <input required type="number" min="0" placeholder="Stock" className="input"
                value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </div>
            <input placeholder="Category" className="input" value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <input placeholder="Image URL" className="input" value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            {error && <p className="text-sm text-red-700">{error}</p>}
            <div className="flex gap-2 pt-1">
              <button type="submit" className="btn-primary flex-1">
                {editingId ? "Save changes" : "Add product"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => { setEditingId(null); setForm(emptyForm); }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3">
            {products.map((p) => (
              <div key={p._id} className="flex items-center gap-4 rounded-sm border border-line p-4">
                <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-sm bg-line/40">
                  {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{p.name}</p>
                  <p className="text-xs text-ink/50">{p.category} · ${p.price.toFixed(2)} · {p.stock} in stock</p>
                </div>
                <button onClick={() => startEdit(p)} className="btn-secondary !px-3 !py-1.5">Edit</button>
                <button onClick={() => handleDelete(p._id)} className="text-sm text-red-700 hover:underline">
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 && <p className="text-ink/50">No orders placed yet.</p>}
          {orders.map((order) => (
            <div key={order._id} className="rounded-sm border border-line p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-ink/40">Order #{order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-sm text-ink/70">{order.user?.name} · {order.user?.email}</p>
                </div>
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order._id, e.target.value)}
                  className="input w-auto"
                >
                  {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="mt-3 space-y-1 text-sm text-ink/70">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{item.name} × {item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between border-t border-line pt-3 font-medium">
                <span>Total</span>
                <span>${order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
