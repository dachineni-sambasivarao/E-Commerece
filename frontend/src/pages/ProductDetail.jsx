import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/client";
import { useCart } from "../context/CartContext.jsx";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch(() => setError("Product not found."));
  }, [id]);

  if (error) return <div className="mx-auto max-w-6xl px-6 py-20 text-center text-ink/60">{error}</div>;
  if (!product) return <div className="mx-auto max-w-6xl px-6 py-20 text-center text-ink/40">Loading...</div>;

  const skuSuffix = product._id.slice(-5).toUpperCase();

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <button onClick={() => navigate(-1)} className="mb-8 text-sm text-ink/50 hover:text-moss">
        ← Back to catalog
      </button>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-sm border border-line bg-line/30">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-ink/30">No image</div>
          )}
          <span className="stamp-tag absolute left-4 top-4 border-ink/40 bg-canvas/90 text-ink/70">
            SKU-{skuSuffix}
          </span>
        </div>

        <div>
          <span className="label">{product.category}</span>
          <h1 className="mt-2 text-3xl font-medium text-ink">{product.name}</h1>
          <p className="mt-4 font-display text-2xl text-ink">${product.price.toFixed(2)}</p>
          <p className="mt-5 text-sm leading-relaxed text-ink/70">{product.description}</p>

          <p className="mt-5 text-sm text-ink/50">
            {product.stock > 0 ? `${product.stock} in stock` : "Currently out of stock"}
          </p>

          {product.stock > 0 && (
            <div className="mt-6 flex items-center gap-4">
              <div className="flex items-center rounded-sm border border-line">
                <button
                  className="px-3 py-2 text-ink/60 hover:text-ink"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span className="w-8 text-center text-sm">{quantity}</span>
                <button
                  className="px-3 py-2 text-ink/60 hover:text-ink"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                >
                  +
                </button>
              </div>

              <button
                className="btn-primary"
                onClick={() => {
                  addToCart(product, quantity);
                  setAdded(true);
                  setTimeout(() => setAdded(false), 1500);
                }}
              >
                {added ? "Added to cart ✓" : "Add to cart"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
