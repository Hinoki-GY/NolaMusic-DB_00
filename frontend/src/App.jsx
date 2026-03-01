import { useEffect, useState } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";

import AlbumDetailPage from "./components/AlbumDetailPage";
import AlbumManagerPanel from "./components/AlbumManagerPanel";
import AlbumSearchPanel from "./components/AlbumSearchPanel";
import PlayerDetailPage from "./components/PlayerDetailPage";
import PlayerManagerPanel from "./components/PlayerManagerPanel";
import PlayerSearchPanel from "./components/PlayerSearchPanel";


function Home({ onPostSuccess }) {
  return (
    <>
      <PlayerSearchPanel onPostSuccess={onPostSuccess} />
      <PlayerManagerPanel onPostSuccess={onPostSuccess} />
      <AlbumSearchPanel />
      <AlbumManagerPanel onPostSuccess={onPostSuccess} />
    </>
  );
}


export default function App() {
  const [successMessage, setSuccessMessage] = useState("");

  const showSuccessMessage = () => {
    setSuccessMessage("Your POST was successful.");
  };

  useEffect(() => {
    if (!successMessage) {
      return;
    }
    const timer = setTimeout(() => setSuccessMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  return (
    <BrowserRouter>
      <main className="container">
        <header>
          <h1>New Orleans Jazz Player & Discography Database</h1>
          <nav className="actions">
            <Link to="/">Home</Link>
          </nav>
          {successMessage ? <div className="toast">{successMessage}</div> : null}
        </header>

        <Routes>
          <Route path="/" element={<Home onPostSuccess={showSuccessMessage} />} />
          <Route path="/players/:id" element={<PlayerDetailPage />} />
          <Route path="/albums/:id" element={<AlbumDetailPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
