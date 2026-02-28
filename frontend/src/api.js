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

export async function fetchPlayers(filters = {}) {
  const response = await api.get("/players/", { params: filters });
  return normalizeList(response.data);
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

export async function createAlbum(data) {
  const response = await api.post("/albums/", data);
  return response.data;
}

export async function updateAlbum(albumId, data) {
  const response = await api.put(`/albums/${albumId}/`, data);
  return response.data;
}
