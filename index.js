
```javascript
import Anthropic from "@anthropic-ai/sdk";
import * as readline from "readline";

const client = new Anthropic();

// Tool definitions for unit and currency conversions
const tools = [
  {
    name: "convert_length",
    description:
      "Convert between different length units (meters, feet, inches, kilometers, miles, etc.)",
    input_schema: {
      type: "object",
      properties: {
        value: {
          type: "number",
          description: "The value to convert",
        },
        from_unit: {
          type: "string",
          description:
            "The unit to convert from (m, km, ft, in, mi, cm, mm, yd)",
        },
        to_unit: {
          type: "string",
          description:
            "The unit to convert to (m, km, ft, in, mi, cm, mm, yd)",
        },
      },
      required: ["value", "from_unit", "to_unit"],
    },
  },
  {
    name: "convert_weight",
    description:
      "Convert between different weight units (kg, g, lb, oz, ton, mg)",
    input_schema: {
      type: "object",
      properties: {
        value: {
          type: "number",
          description: "The value to convert",
        },
        from_unit: {
          type: "string",
          description:
            "The unit to convert from (kg, g, lb, oz, ton, mg, t)",
        },
        to_unit: {
          type: "string",
          description:
            "The unit to convert to (kg, g, lb, oz, ton, mg, t)",
        },
      },
      required: ["value", "from_unit", "to_unit"],
    },
  },
  {
    name: "convert_temperature",
    description: "Convert between temperature units (Celsius, Fahrenheit, Kelvin)",
    input_schema: {
      type: "object",
      properties: {
        value: {
          type: "number",
          description: "The temperature value to convert",
        },
        from_unit: {
          type: "string",
          description: "The unit to convert from (C, F, K)",
        },
        to_unit: {
          type: "string",
          description: "The unit to convert to (C, F, K)",
        },
      },
      required: ["value", "from_unit", "to_unit"],
    },
  },
  {
    name: "convert_currency",
    description: "Convert between different currencies using current rates",
    input_schema: {
      type: "object",
      properties: {
        amount: {
          type: "number",
          description: "The amount to convert",
        },
        from_currency: {
          type: "string",
          description: "The currency code to convert from (USD, EUR, GBP, JPY, etc.)",
        },
        to_currency: {
          type: "string",
          description: "The currency code to convert to (USD, EUR, GBP, JPY, etc.)",
        },
      },
      required: ["amount", "from_currency", "to_currency"],
    },
  },
  {
    name: "convert_volume",
    description: "Convert between different volume units (liters, gallons, ml, etc.)",
    input_schema: {
      type: "object",
      properties: {
        value: {
          type: "number",
          description: "The value to convert",
        },
        from_unit: {
          type: "string",
          description:
            "The unit to convert from (L, ml, gal, fl_oz, cup, pint)",
        },
        to_unit: {
          type: "string",
          description:
            "The unit to convert to (L, ml, gal, fl_oz, cup, pint)",
        },
      },
      required: ["value", "from_unit", "to_unit"],
    },
  },
];

// Currency conversion rates (in production, these would be fetched from an API)
const currencyRates = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 149.5,
  AUD: 1.52,
  CAD: 1.36,
  CHF: 0.88,
  CNY: 7.24,
  INR: 83.12,
  MXN: 17.05,
};

// Conversion factors (all converted to base units)
const lengthToMeters = {
  m: 1,
  km: 1000,
  cm: 0.01,
  mm: 0.001,
  ft: 0.3048,
  in: 0.0254,
  yd: 0.9144,
  mi: 1609.34,
};

const weightToKg = {
  kg: 1,
  g: 0.001,
  mg: 0.000001,
  lb: 0.453592,
  oz: 0.0283495,
  ton: 1000,
  t: 1000,
};

const volumeToLiters = {
  L: 1,
  ml: 0.001,
  gal: 3.78541,
  fl_oz: 0.0295735,
  cup: 0.236588,
  pint: 0.473176,
};

// Tool implementations
function convertLength(value, fromUnit, toUnit) {
  const fromUnitLower = fromUnit.toLowerCase();
  const toUnitLower = toUnit.toLowerCase();

  if (!lengthToMeters[fromUnitLower] || !lengthToMeters[toUnitLower]) {
    return `Error: Unknown length unit. Supported units: ${Object.keys(lengthToMeters).join(", ")}`;
  }

  const meters = value * lengthToMeters[fromUnitLower];