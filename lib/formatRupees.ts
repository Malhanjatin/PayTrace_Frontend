/** Writes an amount the Indian way, such as ₹19,43,600. */
export function formatRupees(amount: number) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}
