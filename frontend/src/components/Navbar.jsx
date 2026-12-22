import { NavLink } from "react-router-dom";
import ThemeToggle from "./ThemeToggle.jsx";
import { AuthControls } from "../context/AuthContext";

export default function Navbar({ theme, setTheme }) {
  return (
    <header className="header">
      <nav className="navInner">
        <NavLink className="navLink" to="/">Home</NavLink>
        <NavLink className="navLink" to="/workouts">Workouts</NavLink>
        <NavLink className="navLink" to="/nutrition">Nutrition</NavLink>
        <NavLink className="navLink" to="/progress">Progress</NavLink>
        <NavLink className="navLink" to="/ai-coach">AI Coach</NavLink>
        <AuthControls />
        <ThemeToggle theme={theme} setTheme={setTheme} />
        <NavLink className="navLink" to="/profile">Profile</NavLink>
      </nav>
    </header>
  );
}
