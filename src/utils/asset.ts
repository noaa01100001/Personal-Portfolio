/// <reference types="vite/client" />

// Antepone la base del sitio (p. ej. /Personal-Portfolio/) a un archivo de public/.
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
