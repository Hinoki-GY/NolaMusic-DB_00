import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { fetchAlbumById } from "../api";


export default function AlbumDetailPage() {
  const { id } = useParams();
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchAlbumById(id);
        setAlbum(data);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  if (loading) {
    return <section className="panel">読み込み中...</section>;
  }

  if (!album) {
    return <section className="panel">データが見つかりません。</section>;
  }

  return (
    <section className="panel">
      <h2>{album.title}</h2>
      {album.recording_year ? <p>{album.recording_year}</p> : null}
      {album.label ? <p>{album.label}</p> : null}
      {album.description ? <p>{album.description}</p> : null}

      <h3>Players</h3>
      <ul>
        {album.players?.map((item) => (
          <li key={item.id}>
            <Link to={`/players/${item.player}`}>{item.player_name}</Link>
            {item.role ? ` (${item.role})` : ""}
          </li>
        ))}
      </ul>

      <h3>External Links</h3>
      <ul>
        {album.album_links?.map((link) => (
          <li key={`${link.label}-${link.url}`}>
            <a href={link.url} target="_blank" rel="noreferrer">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
