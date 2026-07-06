import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function NavBar() {
  const { user, logout, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-baseline gap-2">
          <span className="font-display text-2xl font-medium tracking-tight text-ink">Fieldstock</span>
          <span className="hidden text-[10px] uppercase tracking-[0.2em] text-ink/40 sm:inline">
            General Goods Co.
          </span>
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          <Link to="/" className="hover:text-moss">Catalog</Link>
          {user && (
            <Link to="/orders" className="hover:text-moss">My Orders</Link>
          )}
          {isAdmin && (
            <Link to="/admin" className="hover:text-moss">Admin</Link>
          )}
          <Link to="/cart" className="relative hover:text-moss">
            Cart
            {totalItems > 0 && (
              <span className="absolute -right-3 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-moss text-[10px] font-medium text-canvas">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3 border-l border-line pl-6">
              <span className="text-ink/60">Hi, {user.name.split(" ")[0]}</span>
              <button
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="btn-secondary !px-3 !py-1.5"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 border-l border-line pl-6">
              <Link to="/login" className="hover:text-moss">Log in</Link>
              <Link to="/register" className="btn-primary !px-3 !py-1.5">Sign up</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
