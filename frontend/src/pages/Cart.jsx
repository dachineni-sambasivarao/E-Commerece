import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Cart() {
  const { items, updateQuantity, removeFromCart, totalPrice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="text-2xl font-medium text-ink">Your cart is empty.</h1>
        <Link to="/" className="btn-primary mt-6 inline-flex">Browse the catalog</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-8 text-3xl font-medium text-ink">Your cart</h1>

      <div className="divide-y divide-line border-y border-line">
        {items.map(({ product, quantity }) => (
          <div key={product._id} className="flex items-center gap-4 py-5">
            <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-sm bg-line/40">
              {product.imageUrl && (
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
              )}
            </div>
            <div className="flex-1">
              <p className="font-medium text-ink">{product.name}</p>
              <p className="text-sm text-ink/50">${product.price.toFixed(2)} each</p>
            </div>
            <div className="flex items-center rounded-sm border border-line">
              <button
                className="px-2.5 py-1.5 text-ink/60 hover:text-ink"
                onClick={() => updateQuantity(product._id, quantity - 1)}
              >
                −
              </button>
              <span className="w-8 text-center text-sm">{quantity}</span>
              <button
                className="px-2.5 py-1.5 text-ink/60 hover:text-ink"
                onClick={() => updateQuantity(product._id, Math.min(product.stock, quantity + 1))}
              >
                +
              </button>
            </div>
            <p className="w-20 text-right font-medium">${(product.price * quantity).toFixed(2)}</p>
            <button
              onClick={() => removeFromCart(product._id)}
              className="text-ink/40 hover:text-red-700"
              aria-label={`Remove ${product.name}`}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <span className="text-lg text-ink/60">Subtotal</span>
        <span className="font-display text-2xl text-ink">${totalPrice.toFixed(2)}</span>
      </div>

      <button
        className="btn-primary mt-6 w-full"
        onClick={() => navigate(user ? "/checkout" : "/login")}
      >
        {user ? "Proceed to checkout" : "Log in to check out"}
      </button>
    </div>
  );
}
