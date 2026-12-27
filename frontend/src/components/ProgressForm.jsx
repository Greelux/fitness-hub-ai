import { useState } from "react";
import { Plus } from "lucide-react";

function getToday() {
    const now = new Date();

    return new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
}

export default function ProgressForm({ onAdd, disabled }) {
    const [date, setDate] = useState(getToday);
    const [weight, setWeight] = useState("");
    const [note, setNote] = useState("");

    async function submit(e) {
        e.preventDefault();

        const w = Number(weight);

        if (!date || !Number.isFinite(w) || w < 0.1) return;

        const saved = await onAdd({
            date,
            weight: +w.toFixed(1),
            note: note.trim()
        });

        if (!saved) return;

        setWeight("");
        setNote("");
    }

    return (
        <form onSubmit={submit} className="recordForm">
            <label>
                Measurement date

                <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    required
                    disabled={disabled}
                />
            </label>

            <label>
                Weight (kg)

                <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={weight}
                    onChange={e => setWeight(e.target.value)}
                    placeholder="Enter weight"
                    required
                    disabled={disabled}
                />
            </label>

            <label>
                Note (optional)

                <textarea
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    placeholder="Add a note..."
                    maxLength={500}
                    rows={3}
                    disabled={disabled}
                />
            </label>

            <button type="submit" disabled={disabled}>
                <Plus size={18} />

                {disabled ? "Please wait..." : "Add measurement"}
            </button>
        </form>
    );
}