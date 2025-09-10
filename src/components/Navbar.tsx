interface NavbarProps {
  page: string;
  setPage: (page: "home" | "editor" | "gallery") => void;
}

export default function Navbar({ page, setPage }: NavbarProps) {
  return (
    <nav className="bg-blue-600 text-white p-4 flex justify-center space-x-6">
      <button
        onClick={() => setPage("home")}
        className={`px-4 py-2 rounded ${
          page === "home" ? "bg-blue-800" : "bg-blue-500 hover:bg-blue-700"
        }`}
      >
        Accueil
      </button>
      <button
        onClick={() => setPage("editor")}
        className={`px-4 py-2 rounded ${
          page === "editor" ? "bg-blue-800" : "bg-blue-500 hover:bg-blue-700"
        }`}
      >
        Créer un mème
      </button>
      <button
        onClick={() => setPage("gallery")}
        className={`px-4 py-2 rounded ${
          page === "gallery" ? "bg-blue-800" : "bg-blue-500 hover:bg-blue-700"
        }`}
      >
        Galerie
      </button>
    </nav>
  );
}
