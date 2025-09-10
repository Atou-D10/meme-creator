import React, { useEffect, useRef, useState } from "react";
import { setItem, getItem } from "../utils/storage";
import type { Meme } from "../types/meme";
import toast from "react-hot-toast";

export default function CreateMeme() {
  // --------------------
  // États du composant
  // --------------------
  const [fileName, setFileName] = useState<string | null>(null); // Nom du fichier sélectionné
  const [imageUrl, setImageUrl] = useState<string | null>(null); // URL de l'image pour le canvas
  const [topText, setTopText] = useState("");                     // Texte en haut du mème
  const [bottomText, setBottomText] = useState("");               // Texte en bas du mème
  const [fontSize, setFontSize] = useState(48);                  // Taille de la police
  const [textColor, setTextColor] = useState("#ffffff");         // Couleur du texte
  const [strokeColor, setStrokeColor] = useState("#000000");     // Couleur du contour du texte
  const [isSaving, setIsSaving] = useState(false);               // Indicateur de sauvegarde
  const fileInputRef = useRef<HTMLInputElement | null>(null);    // Référence vers le champ fichier
  const canvasRef = useRef<HTMLCanvasElement | null>(null);      // Référence vers le canvas
  const imgRef = useRef<HTMLImageElement | null>(null);          // Référence vers l'image chargée
  const objectUrlRef = useRef<string | null>(null);              // URL temporaire pour l'image

  const MAX_CANVAS_WIDTH = 1000; // Largeur maximale du canvas

  // --------------------
  // Gestion du téléchargement d'image
  // --------------------
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;

    // Crée une URL temporaire pour l'image
    const url = URL.createObjectURL(f);

    // Révoque l'ancienne URL si elle existe
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = url;

    setImageUrl(url);
    setFileName(f.name);
  };

  // --------------------
  // Dessine l'image et le texte sur le canvas à chaque changement
  // --------------------
  useEffect(() => {
    if (!imageUrl) {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;

    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      drawImageAndText(img);
    };

    img.onerror = (e) => {
      console.error("Erreur chargement image", e);
    };

    return () => {
      cancelled = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUrl, topText, bottomText, fontSize, textColor, strokeColor]);

  // --------------------
  // Helper: coupe le texte en lignes pour ne pas dépasser la largeur max
  // --------------------
  function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
    const words = text.split(" ").filter(Boolean);
    const lines: string[] = [];
    let current = "";
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      const width = ctx.measureText(test).width;
      if (width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  // --------------------
  // Fonction principale pour dessiner l'image et le texte sur le canvas
  // --------------------
  function drawImageAndText(img: HTMLImageElement) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Redimensionne l'image si elle est trop large
    const scale = img.width > MAX_CANVAS_WIDTH ? MAX_CANVAS_WIDTH / img.width : 1;
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);

    canvas.width = w;
    canvas.height = h;

    // Dessine l'image
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    // Configuration du texte
    const scaledFont = Math.max(12, Math.round(fontSize * scale));
    ctx.font = `bold ${scaledFont}px Impact, Haettenschweiler, "Arial Black", sans-serif`;
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(2, Math.round(scaledFont / 12));
    ctx.fillStyle = textColor;
    ctx.strokeStyle = strokeColor;
    ctx.textBaseline = "top";

    const padding = Math.round(scaledFont * 0.6);
    const maxTextWidth = w - padding * 2;
    const lineHeight = scaledFont + 6;

    // Dessine le texte en haut
    if (topText.trim()) {
      const topLines = wrapTextLines(ctx, topText.toUpperCase(), maxTextWidth);
      let y = padding;
      for (const line of topLines) {
        ctx.strokeText(line, w / 2, y);
        ctx.fillText(line, w / 2, y);
        y += lineHeight;
      }
    }

    // Dessine le texte en bas
    if (bottomText.trim()) {
      const bottomLines = wrapTextLines(ctx, bottomText.toUpperCase(), maxTextWidth);
      let yStart = h - padding - bottomLines.length * lineHeight;
      for (const line of bottomLines) {
        ctx.strokeText(line, w / 2, yStart);
        ctx.fillText(line, w / 2, yStart);
        yStart += lineHeight;
      }
    }
  }

  // --------------------
  // Téléchargement du mème
  // --------------------
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return toast.error("Aucune image à télécharger.");
    if (!imageUrl) return toast.error("Veuillez importer une image avant de télécharger.");
    if (!topText.trim()) return toast.error("Veuillez entrer un texte en haut.");
    if (!bottomText.trim()) return toast.error("Veuillez entrer un texte en bas.");

    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `meme_${Date.now()}.png`;
    a.click();

    toast.success("✅ Mème téléchargé !");
  };

  // --------------------
  // Sauvegarde du mème dans localStorage
  // --------------------
  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return toast.error("Aucune image à sauvegarder.");
    if (!imageUrl) return toast.error("Veuillez importer une image avant de sauvegarder.");
    if (!topText.trim()) return toast.error("Veuillez entrer un texte en haut.");
    if (!bottomText.trim()) return toast.error("Veuillez entrer un texte en bas.");

    setIsSaving(true);

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const existing = getItem<Meme[]>("memes") || [];

      const newMeme: Meme = {
        id: String(Date.now()),
        dataUrl,
        createdAt: new Date().toISOString(),
      };

      existing.push(newMeme);
      setItem("memes", existing);

      toast.success("✅ Mème sauvegardé !");

      // Réinitialisation des champs
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTopText("");
      setBottomText("");
      setImageUrl(null);
      setFileName(null);

      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    } catch (err) {
      console.error(err);
      toast.error("❌ Erreur lors de la sauvegarde.");
    } finally {
      setIsSaving(false);
    }
  };

  // --------------------
  // Partage via Web Share API
  // --------------------
  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return toast.error("Aucune image à partager.");
    if (!imageUrl) return toast.error("Veuillez importer une image avant de partager.");
    if (!topText.trim()) return toast.error("Veuillez entrer un texte en haut.");
    if (!bottomText.trim()) return toast.error("Veuillez entrer un texte en bas.");
    if (!navigator.share) return toast.error("Partage non supporté sur ce navigateur.");

    try {
      const blob: Blob | null = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png")
      );
      if (!blob) return toast.error("Impossible de préparer l'image.");

      const file = new File([blob], `meme_${Date.now()}.png`, { type: "image/png" });

      if (navigator.canShare && !navigator.canShare({ files: [file] })) {
        return toast.error("Ce navigateur ne supporte pas le partage de fichiers.");
      }

      await navigator.share({
        files: [file],
        title: "Mon mème",
        text: "Regardez mon mème !",
      });

      toast.success("✅ Mème partagé avec succès !");
    } catch (err) {
      console.error(err);
      toast.error("❌ Erreur pendant le partage.");
    }
  };

  // --------------------
  // Nettoyage de l'URL temporaire à la destruction du composant
  // --------------------
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  // --------------------
  // Rendu du composant
  // --------------------
  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-center text-blue-600 my-6">Créer un Mème</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Controls - côté gauche */}
        <div className="p-4 bg-white rounded shadow flex flex-col">
          <label className="block mb-2 font-medium">Importer une image</label>

          {/* Zone de drop/upload */}
          <label
            htmlFor="fileInput"
            className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded cursor-pointer hover:border-blue-400 mb-3"
          >
            <svg className="h-10 w-10 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" d="M7 16V6a2 2 0 012-2h6a2 2 0 012 2v10" />
              <path strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" d="M7 10l5-5 5 5" />
              <path strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" d="M12 15v6" />
            </svg>
            <div className="text-center text-sm text-gray-600">
              Cliquez pour sélectionner une image
            </div>
            {fileName && <div className="text-xs text-gray-500 mt-2">Sélectionné : {fileName}</div>}
          </label>
          <input
            ref={fileInputRef}
            id="fileInput"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Champs de texte et style */}
          <div className="mt-4 flex flex-col gap-3">
            <label className="block text-sm font-medium">Texte en haut</label>
            <input value={topText} onChange={(e) => setTopText(e.target.value)} className="w-full border rounded p-2" placeholder="TEXTE EN HAUT" />

            <label className="block text-sm font-medium">Texte en bas</label>
            <input value={bottomText} onChange={(e) => setBottomText(e.target.value)} className="w-full border rounded p-2" placeholder="TEXTE EN BAS" />

            <label className="block text-sm font-medium">Taille police ({fontSize}px)</label>
            <input type="range" min={12} max={120} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full" />

            <div className="flex gap-3">
              <div>
                <label className="text-sm">Couleur texte</label>
                <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="block h-9 w-14 p-0 border rounded" />
              </div>
              <div>
                <label className="text-sm">Couleur contour</label>
                <input type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} className="block h-9 w-14 p-0 border rounded" />
              </div>
            </div>

            {/* Boutons */}
            <div className="flex flex-col sm:flex-row gap-2 mt-3">
              <button onClick={handleDownload} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded">
                Télécharger
              </button>
              <button onClick={handleSave} disabled={isSaving} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded">
                {isSaving ? "Sauvegarde..." : "Sauvegarder"}
              </button>
              <button onClick={handleShare} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded">
                Partager
              </button>
            </div>
          </div>
        </div>

        {/* Aperçu du mème - côté droit */}
        <div className="md:col-span-2 p-4 bg-white rounded shadow flex flex-col items-center">
          <div className="w-full flex justify-center items-center mb-3">
            {imageUrl ? (
              <div className="text-sm text-gray-500">Aperçu (passe la souris pour zoom)</div>
            ) : (
              <div className="text-gray-400">Aucune image — importe une image pour commencer.</div>
            )}
          </div>

          <div className="w-full overflow-auto">
            <canvas ref={canvasRef} style={{ maxWidth: "100%", height: "auto" }} className="border rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
