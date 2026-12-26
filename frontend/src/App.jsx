import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import Workouts from "./pages/Workouts.jsx";
import Nutrition from "./pages/Nutrition.jsx";
import Progress from "./pages/Progress.jsx";
import AICoach from "./pages/AICoach.jsx";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";

import useLocalStorage from "./hooks/useLocalStorage";
import { RequireAuth } from "./context/AuthContext";

import "@fontsource-variable/manrope";
import "./App.css";

export default function App() {
  const [theme, setTheme] = useLocalStorage("theme", "dark");

  return (
    <div className={`app-shell ${theme}`}>
      <Navbar theme={theme} setTheme={setTheme} />

      <main className="container">
        <Routes>
          <Route path="/"element={<RequireAuth><Home /></RequireAuth>}/>

          <Route path="/workouts" element={<RequireAuth><Workouts /></RequireAuth>} />
          <Route path="/nutrition" element={<RequireAuth><Nutrition /></RequireAuth>} />
          <Route path="/progress" element={<RequireAuth><Progress /></RequireAuth>} />
          <Route path="/ai-coach" element={<RequireAuth><AICoach /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />

          <Route path="/auth" element={<Auth />} />
        </Routes>
      </main>
    </div>
  );
}