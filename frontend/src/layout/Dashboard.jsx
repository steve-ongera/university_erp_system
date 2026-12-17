import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const MOBILE_QUERY = "(max-width: 992px)";
const STORAGE_KEY = "mu-sidebar-hidden";

export default function Dashboard() {
  // Phones and tablets: a drawer over the page, closed by default
  const [mobileOpen, setMobileOpen] = useState(false);
  // Desktop: visible by default, and the user's choice is remembered
  const [hidden, setHidden] = useState(() => localStorage.getItem(STORAGE_KEY) === "1");

  const toggleSidebar = () => {
    if (window.matchMedia(MOBILE_QUERY).matches) {
      setMobileOpen((v) => !v);
    } else {
      setHidden((v) => !v);
    }
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, hidden ? "1" : "0");
  }, [hidden]);

  // Close the drawer with Escape, or when the screen grows to desktop size
  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const onKey = (e) => e.key === "Escape" && setMobileOpen(false);
    const onResize = (e) => !e.matches && setMobileOpen(false);

    document.addEventListener("keydown", onKey);
    media.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      media.removeEventListener("change", onResize);
    };
  }, []);

  return (
    <div className={`mu-app-shell ${hidden ? "sidebar-hidden" : ""}`}>
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="mu-main">
        <Navbar onToggleSidebar={toggleSidebar} />
        <main className="mu-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}