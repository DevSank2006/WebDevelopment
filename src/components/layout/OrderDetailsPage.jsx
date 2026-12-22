
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  CreditCard,
  PackageCheck,
  ReceiptText
} from "lucide-react";

import { getOrderDetails } from "../Admin/AdminBackendApi";

export default function OrderDetailsPage() {
  const { orderNumber } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getData() {
      try {
        setLoading(true);
        setError("");

        const res = await getOrderDetails(orderNumber);

        console.log("Order Details:", res);

        setOrder(res.data);

      } catch (error) {
        console.error("Failed to fetch order:", error);
        setError("Unable to fetch order details.");
      } finally {
        setLoading(false);
      }
    }

    if (orderNumber) {
      getData();
    }
  }, [orderNumber]);

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2
    })}`;

  if (loading) {
    return (
      <main className="px-5 py-20 text-center text-slate-300">
        Loading order details...
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="px-5 py-20 text-center">
        <h1 className="text-2xl font-bold">
          Order not found
        </h1>

        <p className="mt-2 text-slate-400">
          {error || "No order details available."}
        </p>

        <Link
          to="/dashboard/orders"
          className="mt-4 inline-block text-blue-300"
        >
          Back to orders
        </Link>
      </main>
    );
  }

  return (
    <main className="page-glow min-h-[75vh] px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/dashboard/orders"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft size={15} />
          Back to orders
        </Link>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[.16em] text-blue-200">
          Order details
        </p>

        <h1 className="mt-2 break-all font-display text-3xl font-bold">
          {order.orderNumber}
        </h1>

        <div className="mt-7 grid gap-5 md:grid-cols-2">

          {/* Order information */}

          <section className="glass-strong rounded-3xl p-6">

            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <PackageCheck size={18} className="text-blue-200" />
              Order information
            </h2>

            <dl className="mt-5 space-y-4 text-sm">

              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Packages</dt>
                <dd>{order.totalPackages}</dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Order date</dt>
                <dd>
                  {new Date(order.orderDate).toLocaleDateString("en-IN")}
                </dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Order status</dt>
                <dd className="text-green-400">
                  {order.orderStatus}
                </dd>
              </div>

            </dl>

            <h3 className="mt-6 border-t border-white/10 pt-5 text-sm font-semibold">
              Purchased packages
            </h3>

            <ul className="mt-3 space-y-3 text-sm text-slate-300">

              {order.packages?.map((item, index) => (
                <li
                  key={`${item.serviceId}-${index}`}
                  className="flex justify-between gap-3"
                >

                  <span>
                    {item.packageName}

                    <span className="text-slate-500">
                      {" "}× {item.quantity}
                    </span>
                  </span>

                  <span>
                    {formatPrice(item.subtotal)}
                  </span>

                </li>
              ))}

            </ul>

          </section>

          {/* Payment information */}

          <section className="glass-strong rounded-3xl p-6">

            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <CreditCard size={18} className="text-blue-200" />
              Payment information
            </h2>

            <dl className="mt-5 space-y-4 text-sm">

              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Payment status</dt>
                <dd className="text-green-400">
                  {order.paymentStatus}
                </dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Method</dt>
                <dd>{order.paymentMethod || "N/A"}</dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Transaction</dt>
                <dd className="break-all text-right">
                  {order.transactionId || "N/A"}
                </dd>
              </div>

            </dl>

          </section>

        </div>

        {/* Project information */}

        <section className="glass-strong mt-5 rounded-3xl p-6">

          <h2 className="font-display text-lg font-semibold">
            Project information
          </h2>

          <div className="mt-5 space-y-4 text-sm">

            <div>
              <p className="text-slate-400">Project description</p>
              <p className="mt-2 text-slate-200">
                {order.projectDescription || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-slate-400">Reference website</p>

              {order.referenceWebsite ? (
                <a
                  href={order.referenceWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block break-all text-blue-300 hover:underline"
                >
                  {order.referenceWebsite}
                </a>
              ) : (
                <p className="mt-2">Not provided</p>
              )}
            </div>

          </div>

        </section>

        {/* Price breakdown */}

        <section className="glass-strong mt-5 rounded-3xl p-6">

          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
            <ReceiptText size={18} className="text-blue-200" />
            Price breakdown
          </h2>

          {order.packages?.map((item, index) => (
            <div
              key={`${item.serviceId}-${index}`}
              className="mt-5 flex justify-between gap-3 text-sm"
            >

              <span className="text-slate-300">
                {item.packageName} × {item.quantity}
              </span>

              <span>{formatPrice(item.subtotal)}</span>

            </div>
          ))}

          <div className="my-5 border-t border-white/10" />

          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span className="text-blue-200">
              {formatPrice(order.totalAmount)}
            </span>
          </div>

        </section>

      </div>
    </main>
  );
}
