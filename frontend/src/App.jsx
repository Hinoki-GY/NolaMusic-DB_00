import AlbumManagerPanel from "./components/AlbumManagerPanel";
import PlayerSearchPanel from "./components/PlayerSearchPanel";


export default function App() {
  return (
    <main className="container">
      <header>
        <h1>New Orleans Jazz Player & Discography Database</h1>
      </header>

      <PlayerSearchPanel />
      <AlbumManagerPanel />
    </main>
  );
}
