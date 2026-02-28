import { useEffect, useState } from "react";

import { createAlbum, fetchAlbums, updateAlbum } from "../api";


const createEmptyLink = () => ({ label: "", url: "" });

const emptyForm = {
  title: "",
  recording_year: "",
  label: "",
  description: "",
  album_links: [createEmptyLink()],
};

export default function AlbumManagerPanel() {
  const [albums, setAlbums] = useState([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const loadAlbums = async () => {
    const data = await fetchAlbums();
    setAlbums(data);
  };

  useEffect(() => {
    loadAlbums();
  }, []);

  const onSelectAlbum = (albumId) => {
    setSelectedAlbumId(albumId);
    if (!albumId) {
      setForm(emptyForm);
      return;
    }

    const target = albums.find((album) => String(album.album_id) === String(albumId));
    if (!target) {
      return;
    }

    setForm({
      title: target.title ?? "",
      recording_year: target.recording_year ?? "",
      label: target.label ?? "",
      description: target.description ?? "",
      album_links:
        target.album_links && target.album_links.length
          ? target.album_links.map((item) => ({ label: item.label, url: item.url }))
          : [createEmptyLink()],
    });
  };

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateLinkRow = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      album_links: prev.album_links.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row
      ),
    }));
  };

  const addLinkRow = () => {
    setForm((prev) => ({ ...prev, album_links: [...prev.album_links, createEmptyLink()] }));
  };

  const removeLinkRow = (index) => {
    setForm((prev) => {
      if (prev.album_links.length === 1) {
        return prev;
      }
      return {
        ...prev,
        album_links: prev.album_links.filter((_, rowIndex) => rowIndex !== index),
      };
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    const payload = {
      title: form.title,
      recording_year: form.recording_year ? Number(form.recording_year) : null,
      label: form.label || null,
      description: form.description || null,
      album_links: form.album_links.filter((link) => link.label && link.url),
    };

    try {
      if (selectedAlbumId) {
        await updateAlbum(selectedAlbumId, payload);
      } else {
        await createAlbum(payload);
      }
      await loadAlbums();
      setSelectedAlbumId("");
      setForm(emptyForm);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel">
      <h2>アルバム登録・編集</h2>

      <div className="actions">
        <select value={selectedAlbumId} onChange={(event) => onSelectAlbum(event.target.value)}>
          <option value="">新規登録</option>
          {albums.map((album) => (
            <option key={album.album_id} value={album.album_id}>
              {album.title}
            </option>
          ))}
        </select>
      </div>

      <form className="form" onSubmit={submit}>
        <input
          required
          type="text"
          value={form.title}
          placeholder="作品名・セッション名"
          onChange={(event) => updateField("title", event.target.value)}
        />

        <input
          type="number"
          value={form.recording_year}
          placeholder="録音年"
          onChange={(event) => updateField("recording_year", event.target.value)}
        />

        <input
          type="text"
          value={form.label}
          placeholder="レーベル"
          onChange={(event) => updateField("label", event.target.value)}
        />

        <textarea
          value={form.description}
          placeholder="備考"
          onChange={(event) => updateField("description", event.target.value)}
        />

        <h3>外部リンク</h3>
        {form.album_links.map((link, index) => (
          <div className="link-row" key={`${index}-${selectedAlbumId || "new"}`}>
            <input
              type="text"
              placeholder="サービス名（Spotify / YouTubeなど）"
              value={link.label}
              onChange={(event) => updateLinkRow(index, "label", event.target.value)}
            />
            <input
              type="url"
              placeholder="URL"
              value={link.url}
              onChange={(event) => updateLinkRow(index, "url", event.target.value)}
            />
            <button type="button" onClick={() => removeLinkRow(index)}>
              削除
            </button>
          </div>
        ))}

        <div className="actions">
          <button type="button" onClick={addLinkRow}>
            外部リンクを追加
          </button>
          <button type="submit" disabled={submitting}>
            {submitting ? "保存中..." : selectedAlbumId ? "更新する" : "登録する"}
          </button>
        </div>
      </form>
    </section>
  );
}
