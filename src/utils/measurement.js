// Canonical units permit mixed-unit totals without rounding the stored values.
// US fluid ounces are volume, not mass ounces or UK imperial fluid ounces.
export const units = Object.freeze({
  mL: { dimension:"volume", factor:1, offset:0, label:"mL" },
  L: { dimension:"volume", factor:1000, offset:0, label:"L" },
  us_fl_oz: { dimension:"volume", factor:29.5735295625, offset:0, label:"US fl oz" },
  us_cup: { dimension:"volume", factor:236.5882365, offset:0, label:"US cup" },
  imperial_fl_oz: { dimension:"volume", factor:28.4130625, offset:0, label:"UK fl oz" },
  g: { dimension:"mass", factor:1, offset:0, label:"g" },
  kg: { dimension:"mass", factor:1000, offset:0, label:"kg" },
  oz: { dimension:"mass", factor:28.349523125, offset:0, label:"oz (weight)" },
  lb: { dimension:"mass", factor:453.59237, offset:0, label:"lb" },
  cm: { dimension:"length", factor:1, offset:0, label:"cm" },
  m: { dimension:"length", factor:100, offset:0, label:"m" },
  in: { dimension:"length", factor:2.54, offset:0, label:"in" },
  ft: { dimension:"length", factor:30.48, offset:0, label:"ft" },
  C: { dimension:"temperature", factor:1, offset:0, label:"°C" },
  F: { dimension:"temperature", factor:5/9, offset:-32*5/9, label:"°F" }
});
const canonical = { volume:"mL", mass:"g", length:"cm", temperature:"C" };
function lookup(unit) {
  if (!Object.hasOwn(units, unit)) throw new RangeError("Unknown measurement unit");
  return units[unit];
}
export function numericValue(input) {
  if (typeof input !== "number" && (typeof input !== "string" || !input.trim())) throw new TypeError("Enter a number");
  const value = Number(input);
  if (!Number.isFinite(value)) throw new RangeError("Enter a finite number");
  return value;
}
export function convertMeasurement(input, from, to) {
  const value = numericValue(input), a = lookup(from), b = lookup(to);
  if (a.dimension !== b.dimension) throw new RangeError("Incompatible measurement units");
  const result = (value*a.factor+a.offset-b.offset)/b.factor;
  if (!Number.isFinite(result)) throw new RangeError("Measurement is too large");
  return result;
}
export function createMeasurement(input, unit) {
  const originalValue = numericValue(input), dimension = lookup(unit).dimension;
  if (dimension !== "temperature" && originalValue < 0) throw new RangeError("Quantity must be nonnegative");
  const normalizedUnit = canonical[dimension];
  return { originalValue, originalUnit:unit, normalizedValue:convertMeasurement(originalValue,unit,normalizedUnit), normalizedUnit, dimension };
}
export function totalMeasurements(records, unit) {
  const target = lookup(unit);
  if (target.dimension === "temperature") throw new RangeError("Temperatures cannot be summed");
  return records.reduce((sum, record) => {
    if (record.dimension !== target.dimension) throw new RangeError("Incompatible measurement records");
    return sum + convertMeasurement(record.normalizedValue,record.normalizedUnit,unit);
  },0);
}
export function volumeUnit(system) { return system === "metric" ? "mL" : "us_fl_oz"; }
