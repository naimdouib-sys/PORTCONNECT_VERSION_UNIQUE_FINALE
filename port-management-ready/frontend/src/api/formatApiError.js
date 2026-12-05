// Affiche les messages de validation DRF (champs, tableaux, erreurs imbriquées)
// sans changer le design existant ni masquer le diagnostic réel.
export default function formatApiError(error, fallback = 'Erreur lors de l’enregistrement.') {
  const data = error?.response?.data ?? error;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (Array.isArray(data)) return data.map((item) => formatApiError(item, fallback)).join(' ; ');
  if (typeof data === 'object') {
    const detail = data.detail || data.message;
    if (typeof detail === 'string') return detail;
    const items = Object.entries(data)
      .filter(([key]) => key !== 'stack' && key !== 'config')
      .map(([key, value]) => {
        const content = Array.isArray(value) ? value.join(', ')
          : typeof value === 'object' ? JSON.stringify(value)
          : String(value);
        return `${key}: ${content}`;
      });
    return items.length ? items.join('\n') : fallback;
  }
  return fallback;
}
