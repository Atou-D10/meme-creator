// utils/storage.ts

/**
 * Sauvegarde une valeur dans localStorage
 * @param key - La clé de stockage
 * @param value - La valeur à stocker (stringifiable en JSON)
 */
export const setItem = (key: string, value: unknown): void => {
  try {
    const serializedValue = JSON.stringify(value);
    localStorage.setItem(key, serializedValue);
  } catch (error) {
    console.error(`Erreur lors de l'enregistrement dans localStorage [${key}]:`, error);
  }
};

/**
 * Récupère une valeur depuis localStorage
 * @param key - La clé à rechercher
 * @returns La valeur parsée ou null si absente/erreur
 */
export const getItem = <T>(key: string): T | null => {
  try {
    const item = localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : null;
  } catch (error) {
    console.error(`Erreur lors de la lecture dans localStorage [${key}]:`, error);
    return null;
  }
};

/**
 * Supprime une clé spécifique de localStorage
 * @param key - La clé à supprimer
 */
export const removeItem = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Erreur lors de la suppression dans localStorage [${key}]:`, error);
  }
};

/**
 * Vide entièrement le localStorage
 */
export const clearStorage = (): void => {
  try {
    localStorage.clear();
  } catch (error) {
    console.error("Erreur lors de l'effacement du localStorage:", error);
  }
};
