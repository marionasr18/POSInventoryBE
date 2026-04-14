function toInt(v, fallback = null) {
  if (v === "" || v === undefined || v === null) return fallback;
  const n = parseInt(String(v), 10);
  return Number.isNaN(n) ? fallback : n;
}

function toDecimal(v) {
  if (v === "" || v === undefined || v === null) return null;
  const n = parseFloat(String(v));
  return Number.isNaN(n) ? null : n;
}

function boolActive(v) {
  if (v === true || v === 1 || v === "1") return true;
  if (v === false || v === 0 || v === "0") return false;
  return Boolean(v);
}

module.exports = { toInt, toDecimal, boolActive };
