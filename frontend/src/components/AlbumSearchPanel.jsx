import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { fetchAlbums } from "../api";


export default function AlbumSearchPanel() {
  const [search, setSearch] = useState("");
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const data = await fetchAlbums({ search });
      setAlbums(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, []);

  return (
    <section className="panel">
      <h2>アルバム検索</h2>
      <div className="actions">
        <input
          type="text"
          placeholder="キーワード検索（title/label/description）"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button type="button" onClick={handleSearch}>
          Search
        </button>
      </div>

      {loading ? <p>読み込み中...</p> : null}

      <ul className="card-list">
        {albums.map((album) => (
          <li className="card" key={album.album_id}>
            <h3>{album.title}</h3>
            {album.recording_year ? <p>{album.recording_year}</p> : null}
            {album.label ? <p>{album.label}</p> : null}
            {album.description ? <p>{album.description}</p> : null}
            <div className="actions">
              <Link to={`/albums/${album.album_id}`}>Detail</Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
