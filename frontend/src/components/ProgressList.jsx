import { Scale, Trash2 } from "lucide-react";

export default function ProgressList({
    items,
    onDelete,
    disabled
}) {
    if (!items.length) {
        return (
            <div className="recordEmpty">
                <Scale size={36} />
                <p>No measurements yet.</p>
            </div>
        );
    }

    const sortedItems = [...items].sort(
        (a, b) => b.date.localeCompare(a.date) || b.id - a.id
    );

    return (
        <div className="recordList">
            {sortedItems.map(entry => (
                <div className="recordItem" key={entry.id}>
                    <div className="recordItemIcon">
                        <Scale size={22} />
                    </div>

                    <div className="recordItemInfo">
                        <strong>{entry.weight} kg</strong>

                        <span className="recordDate">
                            {new Date(`${entry.date}T00:00:00`)
                                .toLocaleDateString("en-GB", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric"
                                })}
                        </span>

                        {entry.note && (
                            <p className="progressNote">
                                {entry.note}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        className="recordDelete"
                        disabled={disabled}
                        title="Delete measurement"
                        aria-label={`Delete measurement from ${entry.date}`}
                        onClick={() => {
                            if (window.confirm("Delete this measurement?")) {
                                onDelete(entry.id);
                            }
                        }}
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            ))}
        </div>
    );
}