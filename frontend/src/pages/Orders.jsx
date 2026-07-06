import { useEffect, useState } from "react";
import api from "../api/client";

const statusStyles = {
  pending: "bg-mustard/20 text-ink",
  processing: "bg-moss/15 text-moss",
  shipped: "bg-ink/10 text-ink",
  delivered: "bg-moss/25 text-moss",
  cancelled: "bg-red-100 text-red-700",
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/orders/mine").then((res) => setOrders(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="mx-auto max-w-4xl px-6 py-20 text-ink/40">Loading orders...</div>;

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center text-ink/60">
        You haven't placed any orders yet.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-8 text-3xl font-medium text-ink">Your orders</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="rounded-sm border border-line p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-ink/40">Order #{order._id.slice(-8).toUpperCase()}</p>
                <p className="text-sm text-ink/60">{new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              <span className={`rounded-sm px-2.5 py-1 text-xs font-medium uppercase tracking-wide ${statusStyles[order.status]}`}>
                {order.status}
              </span>
            </div>

            <div className="mt-4 space-y-1 text-sm text-ink/70">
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
    </div>
  );
}
