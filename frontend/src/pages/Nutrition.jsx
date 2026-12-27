import { useMemo, useState } from "react";
import { Flame, Plus } from "lucide-react";

import useRecords from "../hooks/useRecords";
import MealForm from "../components/MealForm";
import MealList from "../components/MealList";

import "./Records.css";
import "./Dashboard.css";

const mealColors = {
    breakfast: "#ff852e",
    lunch: "#ffc36b",
    dinner: "#549cff",
    snack: "#a575ed"
};

function formatNumber(value) {
    return Number(value).toLocaleString("en-US", {
        maximumFractionDigits: 1
    });
}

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
    const [period, setPeriod] = useState("today");

    const today = new Date().toDateString();

    const filteredMeals = useMemo(() => {
        const q = query.trim().toLowerCase();

        return meals.filter(meal => {
            const okText =
                !q || meal.name.toLowerCase().includes(q);

            const okType =
                mealType === "all" || meal.type === mealType;

            const okPeriod =
                period === "all" ||
                new Date(meal.createdAt).toDateString() === today;

            return okText && okType && okPeriod;
        });
    }, [meals, query, mealType, period, today]);

    const totals = useMemo(() => {
        return filteredMeals.reduce(
            (acc, meal) => ({
                kcal: acc.kcal + Number(meal.kcal),
                p: acc.p + Number(meal.p),
                f: acc.f + Number(meal.f),
                c: acc.c + Number(meal.c)
            }),
            { kcal: 0, p: 0, f: 0, c: 0 }
        );
    }, [filteredMeals]);

    const macros = [
        { label: "Protein", value: totals.p, color: "#54ccb4" },
        { label: "Carbs", value: totals.c, color: "#ffc36b" },
        { label: "Fat", value: totals.f, color: "#a575ed" }
    ];

    const totalMacros = totals.p + totals.f + totals.c;

    const mealBreakdown = Object.entries(mealColors).map(
        ([type, color]) => ({
            type,
            color,
            value: filteredMeals
                .filter(meal => meal.type === type)
                .reduce((sum, meal) => sum + Number(meal.kcal), 0)
        })
    );

    let position = 0;

    const segments = mealBreakdown
        .filter(meal => meal.value > 0)
        .map(meal => {
            const start = position;
            position += meal.value / totals.kcal * 100;

            return `${meal.color} ${start}% ${position}%`;
        });

    const ringBackground = totals.kcal > 0 && segments.length
        ? `conic-gradient(${segments.join(", ")})`
        : undefined;

    if (!ready) {
        return <p>{error || "Loading meals..."}</p>;
    }

    return (
        <section className="recordPage">
            <div className="nutritionPageHeader">
                <h1>Nutrition</h1>

                <select
                    value={period}
                    onChange={e => setPeriod(e.target.value)}
                    aria-label="Nutrition period"
                >
                    <option value="today">Today</option>
                    <option value="all">All time</option>
                </select>
            </div>

            <article className="card gradient-orange nutritionSummary">
                <div className="recordHeader">
                    <h2 className="recordTitle">
                        <Flame size={20} />
                        Nutrition totals
                    </h2>

                    <span className="recordMuted">
                        {filteredMeals.length} displayed meals
                    </span>
                </div>

                <div className="nutritionOverview">
                    <div
                        className="calorieRing"
                        style={{ background: ringBackground }}
                    >
                        <div className="calorieRingInner">
                            <strong>{formatNumber(totals.kcal)}</strong>
                            <span>kcal logged</span>
                        </div>
                    </div>

                    <div className="dashboardMacros">
                        <small className="recordMuted">
                            Macro split by grams
                        </small>

                        {macros.map(macro => (
                            <div key={macro.label}>
                                <div className="macroLabel">
                                    <span>{macro.label}</span>
                                    <b>{formatNumber(macro.value)} g</b>
                                </div>

                                <div className="macroTrack">
                                    <div
                                        style={{
                                            width: totalMacros
                                                ? `${macro.value / totalMacros * 100}%`
                                                : "0%",
                                            background: macro.color
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mealLegend">
                    {mealBreakdown.map(meal => (
                        <span key={meal.type}>
                            <i style={{ background: meal.color }} />
                            {meal.type}
                        </span>
                    ))}
                </div>
            </article>

            {error && (
                <p className="recordError" role="alert">
                    {error}
                </p>
            )}

            <div className="recordLayout">
                <article className="card">
                    <h2 className="recordTitle">
                        <Plus size={20} />
                        Log a meal
                    </h2>

                    <MealForm
                        onAdd={addMeal}
                        disabled={busy}
                    />
                </article>

                <article className="card">
                    <h2 className="recordTitle">
                        Meal history
                    </h2>

                    <div className="nutritionFilters">
                        <input
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            placeholder="Search meals..."
                            aria-label="Search meals"
                        />

                        <select
                            value={mealType}
                            onChange={e => setMealType(e.target.value)}
                            aria-label="Meal type"
                        >
                            <option value="all">All types</option>
                            <option value="breakfast">Breakfast</option>
                            <option value="lunch">Lunch</option>
                            <option value="dinner">Dinner</option>
                            <option value="snack">Snack</option>
                        </select>
                    </div>

                    <MealList
                        items={filteredMeals}
                        onDelete={deleteMeal}
                        disabled={busy}
                    />
                </article>
            </div>
        </section>
    );
}