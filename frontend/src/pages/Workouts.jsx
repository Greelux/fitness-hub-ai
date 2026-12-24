import useRecords from "../hooks/useRecords";
import WorkoutForm from "../components/WorkoutForm";
import WorkoutList from "../components/WorkoutList";

export default function Workouts() {
    const {
        items: workouts,
        add: addWorkout,
        remove: deleteWorkout,
        error,
        ready,
        busy
    } = useRecords("/workouts");

    if (!ready) {
        return <p>{error || "Loading workouts..."}</p>;
    }

    return (
        <div>
            <h2>Workouts</h2>

            {error && <p role="alert">{error}</p>}

            <WorkoutForm onAdd={addWorkout} disabled={busy} />
            <WorkoutList items={workouts} onDelete={deleteWorkout} />
        </div>
    );
}