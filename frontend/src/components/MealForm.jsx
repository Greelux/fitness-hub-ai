import { useState } from "react";

export default function MealForm({ onAdd, disabled }) {
  const [name, setName] = useState(""); // Стан назви страви
  const [type, setType] = useState("breakfast"); // Стан типу прийому їжі
  const [kcal, setKcal] = useState(""); // Стан калорій
  const [p, setP] = useState(""); // Стан білків
  const [f, setF] = useState(""); // Стан жирів
  const [c, setC] = useState(""); // Стан вуглеводів

  async function submit(e) { 
    e.preventDefault();  // Забороняємо перезавантаження сторінки
    if (!name.trim()) return;

    const saved = await onAdd({
        name: name.trim(),
        type,
        kcal: Number(kcal) || 0,
        p: Number(p) || 0,
        f: Number(f) || 0,
        c: Number(c) || 0
    });

    if (!saved) return;

    setName("");
    setType("breakfast");
    setKcal("");
    setP("");
    setF("");
    setC("");
}

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: 10, maxWidth: 520 }}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Meal name (e.g. Oatmeal)"
      />

      <select value={type} onChange={(e) => setType(e.target.value)}>
        <option value="breakfast">Breakfast</option>
        <option value="lunch">Lunch</option>
        <option value="dinner">Dinner</option>
        <option value="snack">Snack</option>
      </select>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input value={kcal} onChange={(e) => setKcal(e.target.value)} placeholder="kcal" inputMode="numeric" />
        <input value={p} onChange={(e) => setP(e.target.value)} placeholder="P" inputMode="numeric" />
        <input value={f} onChange={(e) => setF(e.target.value)} placeholder="F" inputMode="numeric" />
        <input value={c} onChange={(e) => setC(e.target.value)} placeholder="C" inputMode="numeric" />
      </div>

      <button type= "submit" disabled={disabled}>
        Add meal
      </button>
    </form>
  );
}
