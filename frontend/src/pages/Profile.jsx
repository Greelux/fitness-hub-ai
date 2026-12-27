import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    UserRound,
    Target,
    Save,
    Sparkles,
    ArrowUpRight,
    CheckCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getProfile, saveProfile } from "../api/profile";

import "./Records.css";
import "./Profile.css";

const initialForm = {
    display_name: "",
    age: "",
    height_cm: "",
    weight_kg: "",
    goal: "general_fitness",
    activity_level: "moderate"
};

export default function Profile() {
    const { token, user } = useAuth();

    const [form, setForm] = useState(initialForm);
    const [savedName, setSavedName] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError("");
        setMessage("");
        setForm(initialForm);
        setSavedName("");

        getProfile(token)
            .then(data => {
                if (active && data) {
                    setForm({
                        display_name: data.display_name ?? "",
                        age: data.age ?? "",
                        height_cm: data.height_cm ?? "",
                        weight_kg: data.weight_kg ?? "",
                        goal: data.goal ?? "general_fitness",
                        activity_level: data.activity_level ?? "moderate"
                    });

                    setSavedName(data.display_name ?? "");
                }
            })
            .catch(err => {
                if (active) setError(err.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [token]);

    function handleChange(e) {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));

        setMessage("");
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (!form.display_name.trim() || saving) return;

        setSaving(true);
        setError("");
        setMessage("");

        const payload = {
            ...form,
            display_name: form.display_name.trim(),
            age: form.age === "" ? null : Number(form.age),
            height_cm: form.height_cm === ""
                ? null : Number(form.height_cm),
            weight_kg: form.weight_kg === ""
                ? null : Number(form.weight_kg)
        };

        try {
            await saveProfile(token, payload);

            setSavedName(payload.display_name);

            setForm(previous => ({
                ...previous,
                display_name: payload.display_name
            }));

            setMessage("Profile saved successfully!");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    const initials = (savedName || user.email)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word[0])
        .join("")
        .toUpperCase();

    if (loading) return <p>Loading profile...</p>;

    return (
        <section className="profilePage">
            <h1>My Profile</h1>

            <div className="profileLayout">

                {/* ACCOUNT */}

                <div className="profileSidebar">
                    <article className="card gradient-orange profileAccount">
                        <div className="profileAvatar">
                            {initials}
                        </div>

                        <h2>{savedName || "Your profile"}</h2>

                        <p>{user.email}</p>
                    </article>

                    <article className="card gradient-purple profileCoach">
                        <Sparkles size={26} />

                        <h2>Personalized AI Coach</h2>

                        <p>
                            Your saved fitness profile may be used by
                            AI Coach to personalize its responses.
                        </p>

                        <Link
                            to="/ai-coach"
                            className="profileCoachLink"
                        >
                            Open AI Coach
                            <ArrowUpRight size={16} />
                        </Link>
                    </article>
                </div>

                {/* SETTINGS */}

                <article className="card">
                    <form
                        onSubmit={handleSubmit}
                        className="recordForm profileForm"
                    >
                        <div className="profileSection">
                            <h2 className="recordTitle">
                                <UserRound size={20} />
                                Personal information
                            </h2>

                            <div className="profileFields">

                                <label className="profileFullWidth">
                                    Display name

                                    <input
                                        name="display_name"
                                        value={form.display_name}
                                        onChange={handleChange}
                                        maxLength={80}
                                        placeholder="Your name"
                                        required
                                        disabled={saving}
                                    />
                                </label>

                                <label>
                                    Age

                                    <input
                                        type="number"
                                        name="age"
                                        min="18"
                                        max="120"
                                        value={form.age}
                                        onChange={handleChange}
                                        placeholder="Age"
                                        disabled={saving}
                                    />
                                </label>

                                <label>
                                    Height (cm)

                                    <input
                                        type="number"
                                        name="height_cm"
                                        min="1"
                                        max="300"
                                        value={form.height_cm}
                                        onChange={handleChange}
                                        placeholder="Height"
                                        disabled={saving}
                                    />
                                </label>

                                <label>
                                    Weight (kg)

                                    <input
                                        type="number"
                                        name="weight_kg"
                                        min="0.1"
                                        max="500"
                                        step="0.1"
                                        value={form.weight_kg}
                                        onChange={handleChange}
                                        placeholder="Weight"
                                        disabled={saving}
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="profileSection profilePreferences">
                            <h2 className="recordTitle">
                                <Target size={20} />
                                Fitness preferences
                            </h2>

                            <div className="profileFields">
                                <label>
                                    Fitness goal

                                    <select
                                        name="goal"
                                        value={form.goal}
                                        onChange={handleChange}
                                        disabled={saving}
                                    >
                                        <option value="general_fitness">General fitness</option>
                                        <option value="muscle_gain">Muscle gain</option>
                                        <option value="strength">Strength</option>
                                        <option value="endurance">Endurance</option>
                                    </select>
                                </label>

                                <label>
                                    Activity level

                                    <select
                                        name="activity_level"
                                        value={form.activity_level}
                                        onChange={handleChange}
                                        disabled={saving}
                                    >
                                        <option value="low">Low</option>
                                        <option value="moderate">Moderate</option>
                                        <option value="high">High</option>
                                    </select>
                                </label>
                            </div>
                        </div>

                        {error && (
                            <p className="recordError" role="alert">
                                {error}
                            </p>
                        )}

                        {message && (
                            <div className="profileSuccess" role="status">
                                <CheckCircle size={18} />
                                {message}
                            </div>
                        )}

                        <button type="submit" disabled={saving}>
                            <Save size={18} />

                            {saving ? "Saving..." : "Save profile"}
                        </button>
                    </form>
                </article>
            </div>
        </section>
    );
}