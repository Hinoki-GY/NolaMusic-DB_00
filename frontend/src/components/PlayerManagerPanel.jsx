import { useEffect, useState } from "react";

import {
  createPlayer,
  fetchInstruments,
  fetchPlayers,
  updatePlayer,
} from "../api";


const initialForm = {
  name_en: "",
  birth_year: "",
  death_year: "",
  birth_state_country: "",
  description: "",
  player_instruments: [],
};


export default function PlayerManagerPanel({ onPostSuccess }) {
  const [players, setPlayers] = useState([]);
  const [instruments, setInstruments] = useState([]);
  const [selectedPlayerId, setSelectedPlayerId] = useState("");
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const loadBase = async () => {
    const [playerData, instrumentData] = await Promise.all([
      fetchPlayers(),
      fetchInstruments(),
    ]);
    setPlayers(playerData);
    setInstruments(instrumentData);
  };

  useEffect(() => {
    loadBase();
  }, []);

  const onSelectPlayer = (playerId) => {
    setSelectedPlayerId(playerId);
    if (!playerId) {
      setForm(initialForm);
      return;
    }

    const target = players.find((item) => String(item.player_id) === String(playerId));
    if (!target) {
      return;
    }

    setForm({
      name_en: target.name_en ?? "",
      birth_year: target.birth_year ?? "",
      death_year: target.death_year ?? "",
      birth_state_country: target.birth_state_country ?? "",
      description: target.description ?? "",
      player_instruments: target.instruments?.map((item) => String(item.inst_id)) ?? [],
    });
  };

  const toggleInstrument = (instId) => {
    setForm((prev) => {
      const exists = prev.player_instruments.includes(instId);
      return {
        ...prev,
        player_instruments: exists
          ? prev.player_instruments.filter((item) => item !== instId)
          : [...prev.player_instruments, instId],
      };
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    const payload = {
      name_en: form.name_en,
      birth_year: form.birth_year ? Number(form.birth_year) : null,
      death_year: form.death_year ? Number(form.death_year) : null,
      birth_state_country: form.birth_state_country || null,
      description: form.description || null,
      player_instruments: form.player_instruments.map((instId) => ({
        instrument: Number(instId),
      })),
    };

    try {
      if (selectedPlayerId) {
        await updatePlayer(selectedPlayerId, payload);
      } else {
        const response = await createPlayer(payload);
        if (response.status === 201 || response.status === 200) {
          onPostSuccess?.();
        }
      }
      await loadBase();
      setSelectedPlayerId("");
      setForm(initialForm);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel">
      <h2>プレイヤー登録・編集（楽器紐づけ同時）</h2>

      <div className="actions">
        <select value={selectedPlayerId} onChange={(event) => onSelectPlayer(event.target.value)}>
          <option value="">新規登録</option>
          {players.map((player) => (
            <option key={player.player_id} value={player.player_id}>
              {player.name_en}
            </option>
          ))}
        </select>
      </div>

      <form className="form" onSubmit={submit}>
        <input
          required
          type="text"
          placeholder="氏名（英語/原語）"
          value={form.name_en}
          onChange={(event) => setForm((prev) => ({ ...prev, name_en: event.target.value }))}
        />

        <div className="grid-4">
          <input
            type="number"
            placeholder="生年"
            value={form.birth_year}
            onChange={(event) => setForm((prev) => ({ ...prev, birth_year: event.target.value }))}
          />
          <input
            type="number"
            placeholder="没年"
            value={form.death_year}
            onChange={(event) => setForm((prev) => ({ ...prev, death_year: event.target.value }))}
          />
          <input
            type="text"
            placeholder="出身州・国"
            value={form.birth_state_country}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, birth_state_country: event.target.value }))
            }
          />
        </div>

        <textarea
          placeholder="備考・略歴"
          value={form.description}
          onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
        />

        <div>
          <h3>楽器</h3>
          <div className="checkbox-grid">
            {instruments.map((inst) => {
              const checked = form.player_instruments.includes(String(inst.inst_id));
              return (
                <label key={inst.inst_id} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleInstrument(String(inst.inst_id))}
                  />
                  <span>{inst.inst_name}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="actions">
          <button type="submit" disabled={submitting}>
            {submitting ? "保存中..." : selectedPlayerId ? "更新する" : "登録する"}
          </button>
        </div>
      </form>
    </section>
  );
}
