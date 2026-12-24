import { useState } from "react"; // useState хук для зберігання стану даних у компоненті

export default function ProgressForm({ onAdd, disabled }) {  //onAdd,callback для додавання запису
  const today = new Date().toISOString().slice(0, 10);    // Отримуємо сьогоднішню дату у форматі YYYY-MM-DD

  const [date, setDate] = useState(today);
  const [weight, setWeight] = useState("");
  const [note, setNote] = useState("");

  async function submit(e) {
    e.preventDefault();

    const w = Number(weight);

    if (!date || !Number.isFinite(w) || w <= 0) return;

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
    <form onSubmit={submit} style={{ display: "grid", gap: 10, maxWidth: 420 }}>
      <input 
      type="date" 
      value={date} // При зміні записуємо нову дату в state
      onChange={(e) => setDate(e.target.value)} /> 
      <input
        value={weight}
        onChange={(e) => setWeight(e.target.value)} 
        placeholder="Weight (kg)"
        inputMode="decimal"
      />

      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Note (optional)"
      />
    
      <button type= "submit" disabled={disabled}>
        Add entry
      </button>
    </form>
  );
}
