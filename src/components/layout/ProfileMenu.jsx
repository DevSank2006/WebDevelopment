
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut } from "lucide-react";

const accountLinks = [
  { label: "My Orders", to: "/dashboard/orders" },
  { label: "My Services", to: "/dashboard/services" },
  { label: "Settings", to: "/dashboard/settings" },
  { label: "Edit Profile", to: "/dashboard/profile" },
];

export default function ProfileMenu({
  name = "User",
  email = "Manage your account",
  profile = "",
}) {
  const [isOpen, setIsOpen] = useState(false);

  const navigate = useNavigate();
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const token = localStorage.getItem("token");

  let currentUser = {};

  try {
    currentUser = JSON.parse(
      localStorage.getItem("user") || "{}"
    );
  } catch {
    currentUser = {};
  }

  const isAdmin =
    Boolean(token) &&
    currentUser.role?.toUpperCase().replace("ROLE_", "") === "ADMIN";

  const closeMenu = () => setIsOpen(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.dispatchEvent(new Event("authChange"));

    closeMenu();
    navigate("/");
  };

  const initial = name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <div ref={menuRef} className="relative shrink-0">

      {/* Profile button */}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label="Open customer account menu"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="
          flex min-h-10 items-center gap-1.5
          rounded-full border border-white/10
          bg-white/[0.03] py-1 pl-1 pr-2
          transition-all duration-200
          hover:border-blue-400/30 hover:bg-white/10
          focus-visible:outline-none
          focus-visible:ring-2 focus-visible:ring-blue-400
          sm:gap-2 sm:py-1.5 sm:pl-1.5 sm:pr-3
        "
      >
        {profile ? (
          <img
            src={profile}
            alt=""
            className="
              h-8 w-8 rounded-full object-cover
              sm:h-9 sm:w-9
            "
          />
        ) : (
          <span
            className="
              flex h-8 w-8 items-center justify-center
              rounded-full bg-gradient-to-br
              from-blue-500 to-indigo-600
              text-sm font-bold text-white shadow-lg
              sm:h-9 sm:w-9 sm:text-base
            "
          >
            {initial}
          </span>
        )}

        <ChevronDown
          size={14}
          className={`transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <>
          {/* Mobile backdrop */}

          <button
            type="button"
            aria-label="Close account menu"
            className="fixed inset-0 z-40 cursor-default bg-black/20"
            onClick={closeMenu}
          />

          {/* Dropdown */}

          <div
            role="menu"
            className="
              absolute -left-20 top-16 z-50 mt-3
              w-[min(18rem,calc(100vw-1.5rem))]
              overflow-hidden rounded-2xl
              border border-white/10
              bg-[#0d1427] p-2
              shadow-[0_20px_60px_rgba(0,0,0,0.45)]
              sm:w-72
              md:w-80
              md:right-0 
              lg:right-20
              md:top-16
            "
          >

            {/* User information */}

            <div className="
              flex min-w-0 items-center gap-3
              border-b border-white/10
              px-3 py-3 sm:py-4
            ">

              {profile ? (
                <img
                  src={profile}
                  alt=""
                  className="
                    h-10 w-10 shrink-0 rounded-full object-cover
                    sm:h-11 sm:w-11
                  "
                />
              ) : (
                <span
                  className="
                    flex h-10 w-10 shrink-0 items-center
                    justify-center rounded-full
                    bg-gradient-to-br from-blue-500 to-indigo-600
                    text-base font-bold text-white
                    sm:h-11 sm:w-11 sm:text-lg
                  "
                >
                  {initial}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {name}
                </p>

                <p className="truncate text-xs text-slate-400">
                  {email}
                </p>
              </div>

            </div>

            {/* Navigation */}

            <nav
              className="space-y-0.5 py-2"
              aria-label="Customer account"
            >

              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  role="menuitem"
                  onClick={closeMenu}
                  className="
                    flex min-h-11 items-center rounded-xl
                    px-3 py-2.5 text-sm font-semibold
                    text-blue-400 transition
                    hover:bg-blue-400/10
                    active:bg-blue-400/20
                  "
                >
                  Admin Dashboard
                </Link>
              )}

              {accountLinks.map(({ label, to }) => (
                <Link
                  key={to}
                  to={to}
                  role="menuitem"
                  onClick={closeMenu}
                  className="
                    flex min-h-11 items-center rounded-xl
                    px-3 py-2.5 text-sm text-slate-300
                    transition hover:bg-white/5 hover:text-white
                    active:bg-white/10
                  "
                >
                  {label}
                </Link>
              ))}

            </nav>

            {/* Logout */}

            <div className="border-t border-white/10 pt-2">

              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="
                  flex min-h-11 w-full items-center gap-2
                  rounded-xl px-3 py-2.5 text-left
                  text-sm text-rose-200 transition
                  hover:bg-rose-400/10
                  active:bg-rose-400/20
                "
              >
                <LogOut size={16} aria-hidden="true" />
                Logout
              </button>

            </div>

          </div>
        </>
      )}

    </div>
  );
}
