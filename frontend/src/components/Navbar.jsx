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
import BrandLogo from "./BrandLogo";

const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/workouts", label: "Workouts", icon: Dumbbell },
  { to: "/nutrition", label: "Nutrition", icon: Utensils },
  { to: "/progress", label: "Progress", icon: ChartNoAxesCombined },
  { to: "/ai-coach", label: "AI Coach", icon: Sparkles },
  { to: "/profile", label: "Profile", icon: UserRound },
];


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