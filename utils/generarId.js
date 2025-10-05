
function generarId(items) {
  if (!items || items.length === 0) return '1';
  const maxId = Math.max(...items.map(i => Number(i.id)));
  return String(maxId + 1);
}
export { generarId }; //exportamos la función