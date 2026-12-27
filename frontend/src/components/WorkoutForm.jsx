import { useState } from "react";
import { Plus } from "lucide-react";

export default function WorkoutForm({ onAdd, disabled }) {
    const [name, setName] = useState("");
    const [type, setType] = useState("strength");
    const [minutes, setMinutes] = useState("");

    async function submit(e) {
        e.preventDefault();

        const duration = Number(minutes);

        if (
            !name.trim() ||
            !Number.isInteger(duration) ||
            duration < 1 ||
            duration > 1440
        ) return;

        const saved = await onAdd({
            name: name.trim(),
            type,
            minutes: duration
        });

        if (!saved) return;

        setName("");
        setType("strength");
        setMinutes("");
    }

    return (
        <form onSubmit={submit} className="recordForm">
            <label>
                Workout name

                <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Push day"
                    maxLength={150}
                    required
                    disabled={disabled}
                />
            </label>

            <label>
                Workout type

                <select
                    value={type}
                    onChange={e => setType(e.target.value)}
                    disabled={disabled}
                >
                    <option value="strength">Strength</option>
                    <option value="cardio">Cardio</option>
                    <option value="mobility">Mobility</option>
                </select>
            </label>

            <label>
                Duration (minutes)

                <input
                    type="number"
                    min="1"
                    max="1440"
                    step="1"
                    value={minutes}
                    onChange={e => setMinutes(e.target.value)}
                    placeholder="e.g. 45"
                    required
                    disabled={disabled}
                />
            </label>

            <button type="submit" disabled={disabled}>
                <Plus size={18} />

                {disabled ? "Please wait..." : "Add workout"}
            </button>
        </form>
    );
}