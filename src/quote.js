// Whole rental days between two yyyy-mm-dd strings; 0 when the dates are missing or reversed.
export const days = (from, to) => {
  const n = Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
  return n > 0 ? n : 0;
};
