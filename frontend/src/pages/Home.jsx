import { useEffect, useState } from "react";
import api from "../api/client";
import ProductCard from "../components/ProductCard.jsx";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(true);
      api
        .get("/products", { params: search ? { search } : {} })
        .then((res) => setProducts(res.data))
        .catch(() => setError("Could not load the catalog. Is the backend running?"))
        .finally(() => setLoading(false));
    }, 250); // debounce search input

    return () => clearTimeout(timeout);
  }, [search]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10 flex flex-col gap-6 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="label">Full catalog</span>
          <h1 className="mt-2 text-4xl font-medium text-ink">Goods, stocked and ready.</h1>
        </div>
        <input
          className="input md:w-72"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <p className="text-red-700">{error}</p>}
      {loading && <p className="text-ink/50">Loading catalog...</p>}

      {!loading && !error && products.length === 0 && (
        <p className="text-ink/50">No products match your search yet.</p>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
}
