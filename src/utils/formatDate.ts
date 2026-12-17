export const formatDate = (value: number): string => {
  const d = new Date(value);

  if (isNaN(d.getTime())) return '—';

  return d.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
