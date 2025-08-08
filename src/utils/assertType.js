/**
 * Проверяет тип значения и бросает TypeError, если не совпадает.
 * @param {unknown} value
 * @param {'string'|'number'|'boolean'|'undefined'|'object'|'function'|'symbol'|'bigint'|'array'|'null'} expected
 * @returns {true}
 */
export function assertType(value, expected) {
  const actual =
    value === null ? 'null'
    : Array.isArray(value) ? 'array'
    : typeof value;

  if (actual !== expected) {
    throw new TypeError(`Expected ${expected}, got ${actual}`);
  }
  return true;
}
