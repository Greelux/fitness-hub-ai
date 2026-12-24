import { useMemo, useState } from "react";
import useRecords from "../hooks/useRecords";
import MealForm from "../components/MealForm";
import MealList from "../components/MealList";

export default function Nutrition() {
    const {
        items: meals,
        add: addMeal,
        remove: deleteMeal,
        error,
        ready,
        busy
    } = useRecords("/meals");

    const [query, setQuery] = useState("");
    const [mealType, setMealType] = useState("all");

    const filteredMeals = useMemo(() => {
        const q = query.trim().toLowerCase();

        return meals.filter(m => {
            const okText = !q || m.name.toLowerCase().includes(q);
            const okType = mealType === "all" || m.type === mealType;

            return okText && okType;
        });
    }, [meals, query, mealType]);

    const totals = useMemo(() => {
        return filteredMeals.reduce(
            (acc, m) => {
                acc.kcal += m.kcal;
                acc.p += m.p;
                acc.f += m.f;
                acc.c += m.c;

                return acc;
            },
            { kcal: 0, p: 0, f: 0, c: 0 }
        );
    }, [filteredMeals]);

    if (!ready) {
        return <p>{error || "Loading meals..."}</p>;
    }

    return (
        <div>
            <h2>Nutrition</h2>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <input
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search meal..."
                />

                <select
                    value={mealType}
                    onChange={e => setMealType(e.target.value)}
                >
                    <option value="all">All</option>
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                </select>
            </div>

            <p>
                <b>Totals:</b> {totals.kcal.toFixed(1)} kcal
                • P {totals.p.toFixed(1)}
                • F {totals.f.toFixed(1)}
                • C {totals.c.toFixed(1)}
            </p>

            {error && <p role="alert">{error}</p>}

            <MealForm onAdd={addMeal} disabled={busy} />

            <MealList
                items={filteredMeals}
                onDelete={deleteMeal}
            />
        </div>
    );
}