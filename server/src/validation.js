function isIntegerish(v) {
  if (v === undefined || v === null) return false;
  return /^\d+$/.test(String(v));
}

function sanitizeInt(v, fallback = null) {
  if (isIntegerish(v)) return parseInt(v, 10);
  return fallback;
}

function isISODateTime(s) {
  if (!s) return false;
  // very tiny check for YYYY-MM-DD or YYYY-MM-DD HH:MM:SS
  return /^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}:?\d{0,2})?$/.test(s);
}

module.exports = { isIntegerish, sanitizeInt, isISODateTime };
