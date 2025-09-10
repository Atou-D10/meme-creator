import './App.css'
import { useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CreateMeme from "./pages/CreateMeme";
import Gallery from "./pages/Gallery";
import { Toaster } from "react-hot-toast";

function App() {
 const [page, setPage] = useState<"home" | "editor" | "gallery">("home");

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <Navbar page={page} setPage={setPage} />

      <main className="p-6">
        {page === "home" && <Home />}
        {page === "editor" && <CreateMeme />}
        {page === "gallery" && <Gallery />}
        <Toaster position="top-right" />
      </main>
    </div>
  );
}

export default App
