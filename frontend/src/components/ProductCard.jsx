import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  const skuSuffix = product._id.slice(-5).toUpperCase();
  const lowStock = product.stock > 0 && product.stock <= 5;
  const outOfStock = product.stock === 0;

  return (
    <Link
      to={`/products/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-sm border border-line bg-white/40 transition-transform hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-line/40">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-ink/30">No image</div>
        )}
        <span className="stamp-tag absolute left-3 top-3 border-ink/40 bg-canvas/90 text-ink/70">
          SKU-{skuSuffix}
        </span>
        {outOfStock && (
          <span className="absolute right-3 top-3 rounded-sm bg-ink/80 px-2 py-0.5 text-[10px] uppercase tracking-wide text-canvas">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="label">{product.category}</span>
        <h3 className="font-display text-lg font-medium leading-snug text-ink">{product.name}</h3>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-display text-lg text-ink">${product.price.toFixed(2)}</span>
          {lowStock && (
            <span className="text-[11px] font-medium uppercase tracking-wide text-mustard">
              Only {product.stock} left
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
