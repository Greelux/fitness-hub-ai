import { useState } from "react";
import { Plus } from "lucide-react";

const initialForm = {
    name: "",
    type: "breakfast",
    kcal: "",
    p: "",
    f: "",
    c: ""
};

const nutritionFields = [
    { name: "kcal", label: "Calories (kcal)" },
    { name: "p", label: "Protein (g)" },
    { name: "f", label: "Fat (g)" },
    { name: "c", label: "Carbs (g)" }
];

export default function MealForm({ onAdd, disabled }) {
    const [form, setForm] = useState(initialForm);

    function handleChange(e) {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function submit(e) {
        e.preventDefault();

        if (!form.name.trim()) return;

        const numbers = {
            kcal: Number(form.kcal),
            p: Number(form.p),
            f: Number(form.f),
            c: Number(form.c)
        };

        if (
            Object.values(numbers).some(
                value => !Number.isFinite(value) || value < 0
            )
        ) return;

        const saved = await onAdd({
            name: form.name.trim(),
            type: form.type,
            ...numbers
        });

        if (!saved) return;

        setForm(initialForm);
    }

    return (
        <form onSubmit={submit} className="recordForm">
            <label>
                Meal name

                <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Oatmeal"
                    maxLength={150}
                    required
                    disabled={disabled}
                />
            </label>

            <label>
                Meal type

                <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    disabled={disabled}
                >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                </select>
            </label>

            <div className="mealFields">
                {nutritionFields.map(field => (
                    <label key={field.name}>
                        {field.label}

                        <input
                            type="number"
                            name={field.name}
                            min="0"
                            step="any"
                            value={form[field.name]}
                            onChange={handleChange}
                            placeholder="0"
                            disabled={disabled}
                        />
                    </label>
                ))}
            </div>

            <button type="submit" disabled={disabled}>
                <Plus size={18} />

                {disabled ? "Please wait..." : "Add meal"}
            </button>
        </form>
    );
}