import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getProfile, saveProfile } from "../api/profile";

export default function Profile() {
    const { token, user } = useAuth();

    const [form, setForm] = useState({
        display_name: "",
        age: "",
        height_cm: "",
        weight_kg: "",
        goal: "general_fitness",
        activity_level: "moderate"
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        let active = true;

        getProfile(token)
            .then(data => {
                if (active && data) {
                    setForm({
                        display_name: data.display_name,
                        age: data.age ?? "",
                        height_cm: data.height_cm ?? "",
                        weight_kg: data.weight_kg ?? "",
                        goal: data.goal,
                        activity_level: data.activity_level
                    });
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
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setError("");
        setMessage("");

        try {
            await saveProfile(token, {
                ...form,
                age: form.age === "" ? null : Number(form.age),
                height_cm: form.height_cm === ""
                    ? null : Number(form.height_cm),
                weight_kg: form.weight_kg === ""
                    ? null : Number(form.weight_kg)
            });

            setMessage("Profile saved successfully!");

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <p>Loading profile...</p>;

    return (
        <section style={{ maxWidth: 500, margin: "40px auto" }}>
            <h1>My Profile</h1>
            <p>{user.email}</p>

            <form
                onSubmit={handleSubmit}
                style={{ display: "grid", gap: 14 }}
            >
                <label>
                    Display name
                    <input
                        name="display_name"
                        value={form.display_name}
                        onChange={handleChange}
                        maxLength={80}
                        required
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
                    />
                </label>

                <label>
                    Fitness goal
                    <select
                        name="goal"
                        value={form.goal}
                        onChange={handleChange}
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
                    >
                        <option value="low">Low</option>
                        <option value="moderate">Moderate</option>
                        <option value="high">High</option>
                    </select>
                </label>

                {error && <p style={{ color: "red" }}>{error}</p>}
                {message && <p style={{ color: "green" }}>{message}</p>}

                <button disabled={saving}>
                    {saving ? "Saving..." : "Save profile"}
                </button>
            </form>
        </section>
    );
}