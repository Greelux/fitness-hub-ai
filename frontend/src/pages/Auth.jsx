import { useState } from "react";
import { Navigate } from "react-router-dom";

import {
    Eye,
    EyeOff,
    ArrowRight
} from "lucide-react";

import { register } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";
import ThemeToggle from "../components/ThemeToggle";

import "./Auth.css";

export default function Auth({ theme, setTheme }) {
    const { user, signIn, ready } = useAuth();

    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();

        if (loading) return;

        setError("");
        setLoading(true);

        try {
            if (isRegister) {
                await register(email.trim(), password);
                setIsRegister(false);
            }

            await signIn(email.trim(), password);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function switchMode() {
        setIsRegister(previous => !previous);
        setShowPassword(false);
        setError("");
    }
    if (!ready) {
        return (
            <div className="auth-loading" role="status">
                Restoring session...
            </div>
        );
    }

    if (user) {
        return <Navigate to="/" replace />;
    }

    return (
        <section className="auth-page">

            {/* BRAND PANEL */}

            <div className="auth-visual">
                <div className="auth-brand">
                    <BrandLogo className="auth-brand-symbol" />

                    <span>
                        FITNESS <b>HUB</b>
                    </span>
                </div>

                <div className="auth-promo">
                    <BrandLogo className="auth-hero-logo" />

                    <h2>
                        Your fitness.
                        <span>Your progress.</span>
                    </h2>

                    <p>
                        Workouts, nutrition, progress and your personal
                        AI Coach — all in one place.
                    </p>
                </div>
            </div>

            {/* AUTH FORM */}

            <div className="auth-side">
                <div className="auth-top">
                    <div className="auth-brand auth-mobile-brand">
                        <BrandLogo className="auth-brand-symbol" />
                        <span>FITNESS <b>HUB</b></span>
                    </div>

                    <ThemeToggle
                        theme={theme}
                        setTheme={setTheme}
                    />
                </div>

                <div className="auth-form-wrap">
                    <article className="auth-card">
                        <h1>
                            {isRegister
                                ? "Create account"
                                : "Welcome back"}
                        </h1>

                        <p className="auth-description">
                            {isRegister
                                ? "Create your Fitness Hub account."
                                : "Sign in to your Fitness Hub account."}
                        </p>

                        <form
                            onSubmit={handleSubmit}
                            className="auth-form"
                        >
                            <label>
                                Email address

                                <input
                                    type="email"
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                    disabled={loading}
                                />
                            </label>

                            <label>
                                Password

                                <div className="auth-password">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        autoComplete={
                                            isRegister
                                                ? "new-password"
                                                : "current-password"
                                        }
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        minLength={isRegister ? 15 : 1}
                                        maxLength={128}
                                        required
                                        disabled={loading}
                                    />

                                    <button
                                        type="button"
                                        className="auth-password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showPassword
                                            ? <EyeOff size={19} />
                                            : <Eye size={19} />}
                                    </button>
                                </div>
                            </label>

                            {isRegister && (
                                <small className="auth-hint">
                                    Use at least 15 characters.
                                </small>
                            )}

                            {error && (
                                <p className="auth-error" role="alert">
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={loading}
                            >
                                {loading
                                    ? "Please wait..."
                                    : isRegister
                                        ? "Create account"
                                        : "Sign in"}

                                <ArrowRight size={19} />
                            </button>
                        </form>

                        <div className="auth-switch">
                            <span>
                                {isRegister
                                    ? "Already have an account?"
                                    : "Don't have an account?"}
                            </span>

                            <button
                                type="button"
                                onClick={switchMode}
                                disabled={loading}
                            >
                                {isRegister
                                    ? "Sign in"
                                    : "Register"}
                            </button>
                        </div>
                    </article>
                </div>
            </div>
        </section>
    );
}