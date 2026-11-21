const crypto = require("crypto");

module.exports = (items) => {
  const groupedItems = new Map();
  for (const { product, quantity, size = "", color = "" } of items) {
    const key = [String(product), String(size || ""), String(color || "")].join(":");
    groupedItems.set(key, (groupedItems.get(key) || 0) + Number(quantity));
  }
  const normalizedItems = [...groupedItems.entries()]
    .map(([selection, quantity]) => `${selection}:${quantity}`)
    .sort()
    .join("|");

  return crypto.createHash("sha256").update(normalizedItems).digest("hex");
};
