import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { fetchPlayerById } from "../api";


export default function PlayerDetailPage() {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchPlayerById(id);
        setPlayer(data);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  if (loading) {
    return <section className="panel">読み込み中...</section>;
  }

  if (!player) {
    return <section className="panel">データが見つかりません。</section>;
  }

  const years = [player.birth_year, player.death_year].filter(
    (value) => value !== null && value !== undefined
  );

  return (
    <section className="panel">
      <h2>{player.name_en}</h2>
      {years.length ? (
        <p>
          {player.birth_year ?? "?"} - {player.death_year ?? ""}
        </p>
      ) : null}
      {player.birth_state_country ? <p>{player.birth_state_country}</p> : null}
      {player.description ? <p>{player.description}</p> : null}

      <h3>Instruments</h3>
      <ul>
        {player.instruments?.map((item) => <li key={item.inst_id}>{item.inst_name}</li>)}
      </ul>

      <h3>Classifications</h3>
      <ul>
        {player.classifications?.map((item) => (
          <li key={item.class_id}>
            {item.category_type}: {item.category_value}
          </li>
        ))}
      </ul>

      <h3>Albums</h3>
      <ul>
        {player.albums?.map((item) => (
          <li key={item.id}>
            <Link to={`/albums/${item.album}`}>{item.album_title}</Link>
            {item.role ? ` (${item.role})` : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
