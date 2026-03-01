import axios from "axios";


const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api",
});

const normalizeList = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload?.results && Array.isArray(payload.results)) {
    return payload.results;
  }
  return [];
};

const normalizePayload = (payload) => {
  if (payload && payload.results && Array.isArray(payload.results)) {
    return payload.results;
  }
  return payload;
};

export async function fetchPlayers(filters = {}) {
  const response = await api.get("/players/", { params: filters });
  return normalizeList(response.data);
}

export async function fetchPlayerById(playerId) {
  const response = await api.get(`/players/${playerId}/`);
  return normalizePayload(response.data);
}

export async function createPlayer(data) {
  return api.post("/players/", data);
}

export async function updatePlayer(playerId, data) {
  return api.put(`/players/${playerId}/`, data);
}

export async function deletePlayer(playerId) {
  return api.delete(`/players/${playerId}/`);
}

export async function fetchInstruments() {
  const response = await api.get("/instruments/");
  return normalizeList(response.data);
}

export async function fetchClassifications() {
  const response = await api.get("/classifications/");
  return normalizeList(response.data);
}

export async function fetchAlbums(filters = {}) {
  const response = await api.get("/albums/", { params: filters });
  return normalizeList(response.data);
}

export async function fetchAlbumById(albumId) {
  const response = await api.get(`/albums/${albumId}/`);
  return normalizePayload(response.data);
}

export async function createAlbum(data) {
  return api.post("/albums/", data);
}

export async function updateAlbum(albumId, data) {
  return api.put(`/albums/${albumId}/`, data);
}

export async function deleteAlbum(albumId) {
  return api.delete(`/albums/${albumId}/`);
}
