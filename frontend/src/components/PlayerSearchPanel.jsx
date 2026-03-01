import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { deletePlayer, fetchClassifications, fetchInstruments, fetchPlayers } from "../api";


export default function PlayerSearchPanel() {
  const [players, setPlayers] = useState([]);
  const [instruments, setInstruments] = useState([]);
  const [classifications, setClassifications] = useState([]);
  const [filters, setFilters] = useState({
    name: "",
    instrument_id: "",
    category_type: "",
    category_value: "",
    search: "",
  });
  const [loading, setLoading] = useState(false);

  const classTypes = useMemo(
    () => [...new Set(classifications.map((item) => item.category_type))],
    [classifications]
  );

  const classValues = useMemo(() => {
    if (!filters.category_type) {
      return classifications.map((item) => item.category_value);
    }
    return classifications
      .filter((item) => item.category_type === filters.category_type)
      .map((item) => item.category_value);
  }, [classifications, filters.category_type]);

  useEffect(() => {
    const loadBaseData = async () => {
      const [instData, classData] = await Promise.all([
        fetchInstruments(),
        fetchClassifications(),
      ]);
      setInstruments(instData);
      setClassifications(classData);
    };

    loadBaseData();
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const next = await fetchPlayers(filters);
      setPlayers(next);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, []);

  const handleDelete = async (playerId) => {
    const ok = window.confirm("Delete this player?");
    if (!ok) {
      return;
    }
    await deletePlayer(playerId);
    await handleSearch();
  };

  return (
    <section className="panel">
      <h2>プレイヤー検索</h2>

      <div className="grid-4">
        <input
          type="text"
          placeholder="名前（部分一致）"
          value={filters.name}
          onChange={(event) => setFilters({ ...filters, name: event.target.value })}
        />

        <input
          type="text"
          placeholder="キーワード検索（name/description）"
          value={filters.search}
          onChange={(event) => setFilters({ ...filters, search: event.target.value })}
        />

        <select
          value={filters.instrument_id}
          onChange={(event) =>
            setFilters({ ...filters, instrument_id: event.target.value })
          }
        >
          <option value="">楽器（すべて）</option>
          {instruments.map((instrument) => (
            <option key={instrument.inst_id} value={instrument.inst_id}>
              {instrument.inst_name}
            </option>
          ))}
        </select>

        <select
          value={filters.category_type}
          onChange={(event) =>
            setFilters({ ...filters, category_type: event.target.value, category_value: "" })
          }
        >
          <option value="">分類種別（すべて）</option>
          {classTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <select
          value={filters.category_value}
          onChange={(event) =>
            setFilters({ ...filters, category_value: event.target.value })
          }
        >
          <option value="">分類値（すべて）</option>
          {classValues.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>

      <div className="actions">
        <button type="button" onClick={handleSearch}>
          検索
        </button>
      </div>

      {loading ? <p>読み込み中...</p> : null}

      <ul className="card-list">
        {players.map((player) => {
          const years = [player.birth_year, player.death_year].filter(
            (value) => value !== null && value !== undefined
          );
          const yearLabel =
            years.length === 0
              ? ""
              : player.death_year
                ? `${player.birth_year ?? "?"} - ${player.death_year}`
                : `${player.birth_year ?? "?"} -`;

          return (
            <li className="card" key={player.player_id}>
              <h3>{player.name_en}</h3>
              {yearLabel ? <p>{yearLabel}</p> : null}
              {player.birth_state_country ? <p>{player.birth_state_country}</p> : null}
              {player.description ? <p>{player.description}</p> : null}

              {player.instruments?.length ? (
                <p>楽器: {player.instruments.map((item) => item.inst_name).join(", ")}</p>
              ) : null}

              {player.classifications?.length ? (
                <p>
                  分類: {player.classifications
                    .map((item) => `${item.category_type}:${item.category_value}`)
                    .join(", ")}
                </p>
              ) : null}

              <div className="actions">
                <Link to={`/players/${player.player_id}`}>Detail</Link>
                <button type="button" onClick={() => handleDelete(player.player_id)}>
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
