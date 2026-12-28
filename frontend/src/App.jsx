import { Routes, Route, Outlet, Navigate } from "react-router-dom";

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

function AppLayout({ theme, setTheme }) {
    return (
        <div className={`app-shell ${theme}`}>
            <Navbar theme={theme} setTheme={setTheme} />

            <main className="container">
                <Outlet />
            </main>
        </div>
    );
}

export default function App() {
    const [theme, setTheme] = useLocalStorage("theme", "dark");

    return (
        <Routes>
            <Route
                path="/auth"
                element={
                    <div className={`auth-shell ${theme}`}>
                        <Auth theme={theme} setTheme={setTheme} />
                    </div>
                }
            />

            <Route
                element={
                    <RequireAuth>
                        <AppLayout
                            theme={theme}
                            setTheme={setTheme}
                        />
                    </RequireAuth>
                }
            >
                <Route path="/" element={<Home />} />
                <Route path="/workouts" element={<Workouts />} />
                <Route path="/nutrition" element={<Nutrition />} />
                <Route path="/progress" element={<Progress />} />
                <Route path="/ai-coach" element={<AICoach />} />
                <Route path="/profile" element={<Profile />} />
            </Route>

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}