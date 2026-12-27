import {
    Dumbbell,
    Footprints,
    Activity,
    Trash2
} from "lucide-react";

const workoutIcons = {
    strength: Dumbbell,
    cardio: Footprints,
    mobility: Activity
};

export default function WorkoutList({
    items,
    onDelete,
    disabled
}) {
    if (!items.length) {
        return (
            <div className="recordEmpty">
                <Dumbbell size={36} />
                <p>No workouts to display.</p>
            </div>
        );
    }

    const sortedItems = [...items].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    return (
        <div className="recordList">
            {sortedItems.map(workout => {
                const Icon = workoutIcons[workout.type] || Activity;

                return (
                    <div className="recordItem" key={workout.id}>
                        <div className="recordItemIcon">
                            <Icon size={22} />
                        </div>

                        <div className="recordItemInfo">
                            <strong>{workout.name}</strong>

                            <span className="recordMuted">
                                {workout.type} · {workout.minutes} min
                            </span>

                            <span className="recordDate">
                                {new Date(workout.createdAt)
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
                            aria-label={`Delete ${workout.name}`}
                            title="Delete workout"
                            onClick={() => {
                                if (window.confirm("Delete this workout?")) {
                                    onDelete(workout.id);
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