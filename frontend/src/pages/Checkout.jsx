import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useCart } from "../context/CartContext.jsx";

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    addressLine: "",
    city: "",
    postalCode: "",
    country: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        items: items.map(({ product, quantity }) => ({ productId: product._id, quantity })),
        shippingAddress: form,
      };
      const res = await api.post("/orders", payload);
      clearCart();
      navigate("/orders", { state: { justPlacedOrderId: res.data._id } });
    } catch (err) {
      setError(err.response?.data?.message || "Checkout failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center text-ink/60">
        Your cart is empty — nothing to check out yet.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-8 text-3xl font-medium text-ink">Checkout</h1>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full name</label>
            <input required name="fullName" className="input mt-1" value={form.fullName} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Address</label>
            <input required name="addressLine" className="input mt-1" value={form.addressLine} onChange={handleChange} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">City</label>
              <input required name="city" className="input mt-1" value={form.city} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Postal code</label>
              <input required name="postalCode" className="input mt-1" value={form.postalCode} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label className="label">Country</label>
            <input required name="country" className="input mt-1" value={form.country} onChange={handleChange} />
          </div>

          {error && <p className="text-sm text-red-700">{error}</p>}

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Placing order..." : `Place order — $${totalPrice.toFixed(2)}`}
          </button>
          <p className="text-xs text-ink/40">
            This is a demo store — no real payment is collected at checkout.
          </p>
        </form>

        <div className="rounded-sm border border-line p-6">
          <h2 className="mb-4 font-display text-lg">Order summary</h2>
          <div className="space-y-3 text-sm">
            {items.map(({ product, quantity }) => (
              <div key={product._id} className="flex justify-between">
                <span className="text-ink/70">{product.name} × {quantity}</span>
                <span>${(product.price * quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-line pt-4 font-medium">
            <span>Total</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
