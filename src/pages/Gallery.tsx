import { useState } from "react";
import { getItem, setItem } from "../utils/storage";
import type { Meme } from "../types/meme";
import toast from "react-hot-toast";

export default function Gallery() {
  // --------------------
  // États du composant
  // --------------------
  const [memes, setMemes] = useState<Meme[]>(getItem<Meme[]>("memes") || []);
  const [selectedMeme, setSelectedMeme] = useState<Meme | null>(null);

  // --------------------
  // Supprimer un mème avec confirmation via toast
  // --------------------
  const handleDelete = (id: string) => {
    toast((t) => (
      <div className="flex flex-col gap-2">
        <span>Voulez-vous vraiment supprimer ce mème ?</span>
        <div className="flex justify-end gap-2">
          <button
            className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300"
            onClick={() => toast.dismiss(t.id)}
          >
            Annuler
          </button>
          <button
            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
            onClick={() => {
              const updated = memes.filter((m) => m.id !== id);
              setMemes(updated);
              setItem("memes", updated);
              setSelectedMeme(null);
              toast.success("Mème supprimé !");
              toast.dismiss(t.id);
            }}
          >
            Supprimer
          </button>
        </div>
      </div>
    ));
  };

  // --------------------
  // Télécharger le mème
  // --------------------
  const handleDownload = (meme: Meme) => {
    const a = document.createElement("a");
    a.href = meme.dataUrl;
    a.download = `meme_${meme.id}.png`;
    a.click();
    toast.success("Téléchargement terminé !");
  };

  // --------------------
  // Partager le mème via Web Share API
  // --------------------
  const handleShare = async (meme: Meme) => {
    if (!navigator.share) {
      toast.error("Partage non supporté sur ce navigateur.");
      return;
    }

    try {
      const res = await fetch(meme.dataUrl);
      const blob = await res.blob();
      const file = new File([blob], `meme_${meme.id}.png`, { type: "image/png" });

      if (navigator.canShare && !navigator.canShare({ files: [file] })) {
        toast.error("Partage de fichiers non supporté.");
        return;
      }

      await navigator.share({ files: [file], title: "Mon mème", text: "Regardez mon mème !" });
      toast.success("Mème partagé !");
    } catch (err) {
      console.error(err);
      toast.error("Erreur pendant le partage.");
    }
  };

  // --------------------
  // Si aucun mème n'est présent
  // --------------------
  if (memes.length === 0) return <p className="p-4">Aucun mème sauvegardé</p>;

  // --------------------
  // Rendu du composant
  // --------------------
  return (
    <>
      {/* Grille des mèmes */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4">
        {memes.map((m) => (
          <div
            key={m.id}
            className="border p-2 cursor-pointer hover:scale-105 transition-transform"
            onClick={() => setSelectedMeme(m)}
          >
            <img src={m.dataUrl} alt="Meme" className="w-full h-auto" />
          </div>
        ))}
      </div>

      {/* Modal pour mème sélectionné */}
      {selectedMeme && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded relative max-w-xl w-full">
            {/* Bouton fermer */}
            <button
              className="absolute top-2 right-2 text-gray-700 hover:text-gray-900 text-xl"
              onClick={() => setSelectedMeme(null)}
            >
              ✖
            </button>

            {/* Image du mème */}
            <img src={selectedMeme.dataUrl} alt="Meme" className="w-full h-auto mb-4" />

            {/* Actions: Télécharger, Partager, Supprimer */}
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => handleDownload(selectedMeme)}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded"
              >
                Télécharger
              </button>
              <button
                onClick={() => handleShare(selectedMeme)}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded"
              >
                Partager
              </button>
              <button
                onClick={() => handleDelete(selectedMeme.id)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
