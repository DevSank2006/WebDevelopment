
import { ArrowUpRight, Clock3, FileText, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../../hooks/useCart";
import { useState } from "react";

export default function PackageCard({ item, compact = false }) {
  const { add,showLoginPopup  } = useCart();
  const [showToast, setShowToast] = useState(false);

const handleAddToCart = async () => {
   const response = await add(item.id, 1);
  if (!response) return;

setShowToast(true);

  setTimeout(() => {
    setShowToast(false);
  }, 2000);
};
  return (
    <article className="glass flex flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-white/20">
      <Link
        to={`/product/${item.id}`}
        state={{ package: item }}
        aria-label={`View ${item.title}`}
        className="block h-44 overflow-hidden"
      >
        {item.imageUrl ? (
          <img
            className="h-full w-full object-cover transition duration-500 hover:scale-[1.03]"
            alt={item.title}
            src={item.imageUrl}
            loading="lazy"
          />
        ) : (
          <div
            className={`h-full w-full bg-gradient-to-br ${item.accent}`}
            aria-label={`${item.category} package artwork`}
          />
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="text-xs uppercase text-blue-400">{item.category}</div>
        <Link
          to={`/product/${item.id}`}
           state={{ package: item }}
          className="mt-1 flex items-center justify-between gap-2 font-display text-lg font-semibold hover:text-blue-300"
        >
          {item.title}
          <ArrowUpRight size={16} className="shrink-0 text-slate-500" />
        </Link>
        {!compact && (
          <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-400">
            {item.description}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-1">
          {item.features.slice(0, 3).map((feature) => (
            <span
              key={feature}
              className="rounded-full border border-white/10 bg-slate-800/80 px-2 py-0.5 text-[10px] text-slate-300"
            >
              {feature}
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div>
            <div className="font-display text-2xl font-bold">₹{item.price}</div>
            <div className="text-[11px] text-slate-500">
              <FileText className="mr-1 inline h-3 w-3" />
              {item.totalPages} pages · {item.estimatedDays} days
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleAddToCart()}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg transition hover:brightness-110"
          >
           <div
  className={`absolute -top-0 left-32  z-50 w-max -translate-x-36 transition-all duration-300 md:top-[20px] md:left-6 lg:top-[40px] lg:left-0 ${
    showToast
      ? "-translate-y-[calc(100%+10px)] opacity-100"
      : "-translate-y-[calc(100%+4px)] opacity-0 pointer-events-none"
  }`}
>
  <div className="rounded-xl bg-gradient-to-br from-white/45 via-blue-300/45 to-blue-500/45 p-[0.5px] shadow-[0_0_3px_rgba(255,255,255,0.18),0_0_6px_rgba(59,130,246,0.2)]">
    <div className="relative   overflow-hidden rounded-[11px] bg-gradient-to-r from-blue-600 to-indigo-600 px-1.5 py-1.5 text-[11px] font-semibold text-white">
      <div className="relative flex items-center gap-2">
        <span className="flex h-3 w-3 items-center justify-center rounded-full border border-white/45 bg-white/15 text-[9px]">
          ✓
        </span>
        Added to cart!
      </div>
    </div>
  </div>
</div>
            <ShoppingCart className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
