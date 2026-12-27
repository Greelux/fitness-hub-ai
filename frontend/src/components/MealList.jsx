import {
    Coffee,
    Soup,
    Utensils,
    Apple,
    Trash2
} from "lucide-react";

const mealIcons = {
    breakfast: Coffee,
    lunch: Soup,
    dinner: Utensils,
    snack: Apple
};

export default function MealList({
    items,
    onDelete,
    disabled
}) {
    if (!items.length) {
        return (
            <div className="recordEmpty">
                <Utensils size={36} />
                <p>No meals to display.</p>
            </div>
        );
    }

    const sortedMeals = [...items].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    return (
        <div className="recordList">
            {sortedMeals.map(meal => {
                const Icon = mealIcons[meal.type] || Utensils;

                return (
                    <div className="recordItem" key={meal.id}>
                        <div className="recordItemIcon">
                            <Icon size={22} />
                        </div>

                        <div className="recordItemInfo">
                            <strong>{meal.name}</strong>

                            <span className="mealType">
                                {meal.type} · {meal.kcal} kcal
                            </span>

                            <div className="mealMacroTags">
                                <span className="proteinTag">
                                    P {meal.p} g
                                </span>

                                <span className="carbsTag">
                                    C {meal.c} g
                                </span>

                                <span className="fatTag">
                                    F {meal.f} g
                                </span>
                            </div>

                            <span className="recordDate">
                                {new Date(meal.createdAt)
                                    .toLocaleDateString("en-GB", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric"
                                    })}
                            </span>
                        </div>

                        <button
                            type="button"
                            className="recordDelete"
                            disabled={disabled}
                            title="Delete meal"
                            aria-label={`Delete ${meal.name}`}
                            onClick={() => {
                                if (window.confirm("Delete this meal?")) {
                                    onDelete(meal.id);
                                }
                            }}
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}