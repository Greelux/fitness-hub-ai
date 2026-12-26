import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Dumbbell,
  Utensils,
  ChartNoAxesCombined,
  Sparkles,
  UserRound,
} from "lucide-react";

import ThemeToggle from "./ThemeToggle.jsx";
import { AuthControls } from "../context/AuthContext";

const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/workouts", label: "Workouts", icon: Dumbbell },
  { to: "/nutrition", label: "Nutrition", icon: Utensils },
  { to: "/progress", label: "Progress", icon: ChartNoAxesCombined },
  { to: "/ai-coach", label: "AI Coach", icon: Sparkles },
  { to: "/profile", label: "Profile", icon: UserRound },
];

function BrandLogo() {
  return (
    <svg
      viewBox="0 0 750 410"
      className="brandLogo"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 410 L164 91 Q214 0 316 0 L563 0
        L492 95 L319 95 Q286 95 266 124 L245 161
        L579 161 L631 54 L750 54 L574 410 L456 410
        L535 247 L458 247 Q429 247 408 275 L363 369
        L258 369 L316 247 L244 247 Q214 248 192 280
        L119 410 Z"
      />
    </svg>
  );
}

export default function Navbar({ theme, setTheme }) {
  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand">
        <BrandLogo />

        <div className="brandText">
          FITNESS<span> HUB</span>
        </div>
      </NavLink>

      <nav className="sidebarNav" aria-label="Main navigation">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className="navLink"
          >
            <Icon size={20} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebarFooter">
        <ThemeToggle theme={theme} setTheme={setTheme} />
        <AuthControls />
      </div>
    </aside>
  );
}