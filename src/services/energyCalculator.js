/**
 * Household Energy Calculator Service
 * Formulas:
 *   Daily Units (kWh) = (Wattage × Quantity × Hours) / 1000
 *   Monthly Units (kWh) = Daily Units × 30
 *   Estimated Monthly Cost = Monthly Units × Tariff per Unit
 */

export const CO2_KG_PER_KWH_INDIA = 0.82; // Indicative CEA grid emission factor

export const DEFAULT_TARIFF_PER_UNIT = 7.5;

export const SAMPLE_APPLIANCES = [
  {
    id: 'sample-fan',
    name: 'Ceiling Fan',
    category: 'Cooling',
    wattage: 75,
    quantity: 3,
    hoursPerDay: 10,
  },
  {
    id: 'sample-led',
    name: 'LED Bulbs',
    category: 'Lighting',
    wattage: 12,
    quantity: 6,
    hoursPerDay: 6,
  },
  {
    id: 'sample-fridge',
    name: 'Refrigerator (Double Door)',
    category: 'Kitchen',
    wattage: 180,
    quantity: 1,
    hoursPerDay: 12,
  },
  {
    id: 'sample-ac',
    name: 'Inverter Split AC (1.5 Ton)',
    category: 'Cooling',
    wattage: 1500,
    quantity: 1,
    hoursPerDay: 5,
  },
  {
    id: 'sample-tv',
    name: 'LED TV & Wi-Fi Router',
    category: 'Entertainment',
    wattage: 95,
    quantity: 1,
    hoursPerDay: 5,
  },
  {
    id: 'sample-geyser',
    name: 'Electric Water Heater (Geyser)',
    category: 'Heating',
    wattage: 2000,
    quantity: 1,
    hoursPerDay: 0.75,
  },
];

export const APPLIANCE_PRESETS = [
  { name: 'Ceiling Fan (Standard)', category: 'Cooling', wattage: 75, hoursPerDay: 10 },
  { name: 'BLDC Ceiling Fan', category: 'Cooling', wattage: 32, hoursPerDay: 10 },
  { name: 'LED Bulb (9W–12W)', category: 'Lighting', wattage: 12, hoursPerDay: 6 },
  { name: 'LED Tube Light', category: 'Lighting', wattage: 20, hoursPerDay: 6 },
  { name: 'Inverter Split AC (1.5 Ton)', category: 'Cooling', wattage: 1500, hoursPerDay: 6 },
  { name: 'Refrigerator', category: 'Kitchen', wattage: 180, hoursPerDay: 12 },
  { name: 'Washing Machine', category: 'Laundry', wattage: 500, hoursPerDay: 1 },
  { name: 'Electric Water Heater (Geyser)', category: 'Heating', wattage: 2000, hoursPerDay: 0.75 },
  { name: 'Microwave Oven', category: 'Kitchen', wattage: 1200, hoursPerDay: 0.5 },
  { name: 'Desktop Computer / Laptop', category: 'Office', wattage: 120, hoursPerDay: 6 },
  { name: 'Water Pump (0.5 HP)', category: 'Utility', wattage: 375, hoursPerDay: 1 },
];

export function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function validateAppliance(input) {
  const errors = {};
  const name = String(input?.name ?? '').trim();
  const wattage = Number(input?.wattage);
  const quantity = Number(input?.quantity);
  const hoursPerDay = Number(input?.hoursPerDay);

  if (!name || name.length < 2) {
    errors.name = 'Enter an appliance name (at least 2 characters).';
  }
  if (!Number.isFinite(wattage) || wattage <= 0 || wattage > 25000) {
    errors.wattage = 'Wattage must be between 1 and 25,000 W.';
  }
  if (!Number.isFinite(quantity) || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    errors.quantity = 'Quantity must be a whole number between 1 and 100.';
  }
  if (!Number.isFinite(hoursPerDay) || hoursPerDay <= 0 || hoursPerDay > 24) {
    errors.hoursPerDay = 'Daily hours must be greater than 0 and at most 24.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateTariff(tariff) {
  const value = Number(tariff);
  if (!Number.isFinite(value) || value < 0 || value > 50) {
    return 'Electricity tariff must be between ₹0 and ₹50 per unit (kWh).';
  }
  return '';
}

export function calculateApplianceUsage(appliance, tariffPerUnit = DEFAULT_TARIFF_PER_UNIT) {
  const wattage = Number(appliance.wattage) || 0;
  const quantity = Number(appliance.quantity) || 0;
  const hoursPerDay = Number(appliance.hoursPerDay) || 0;
  const tariff = Math.max(0, Number(tariffPerUnit) || 0);

  const dailyUnits = (wattage * quantity * hoursPerDay) / 1000;
  const monthlyUnits = dailyUnits * 30;
  const monthlyCost = monthlyUnits * tariff;

  return {
    ...appliance,
    wattage,
    quantity,
    hoursPerDay,
    dailyUnits: round2(dailyUnits),
    monthlyUnits: round2(monthlyUnits),
    monthlyCost: round2(monthlyCost),
  };
}

export function generateEnergySuggestions(breakdown, summary) {
  const suggestions = [];
  if (!breakdown.length) return suggestions;

  const top = breakdown[0];
  if (top && top.percentage >= 30) {
    suggestions.push({
      title: `Focus on ${top.name} (${top.percentage}% of usage)`,
      detail: `${top.name} consumes ${top.monthlyUnits} kWh/month (approx. ₹${top.monthlyCost}). Even a 15–20% reduction in daily runtime or upgrading to a higher BEE star-rated model yields immediate savings.`,
      priority: 'high',
    });
  }

  const hasAC = breakdown.some((a) => /ac|air\s*condition/i.test(a.name) && a.hoursPerDay >= 4);
  if (hasAC) {
    suggestions.push({
      title: 'Set AC thermostat to 24°C–26°C',
      detail: 'Every 1°C increase in AC setpoint typically lowers compressor electricity consumption by ~5–6%. Pair with ceiling fans to circulate cool air evenly.',
      priority: 'medium',
    });
  }

  const hasStandardFan = breakdown.some((a) => /fan/i.test(a.name) && a.wattage >= 60);
  if (hasStandardFan) {
    suggestions.push({
      title: 'Consider BLDC fans for high-hour rooms',
      detail: 'Standard induction ceiling fans draw ~70–75W, while BLDC fans draw ~28–35W—cutting fan electricity consumption by over half.',
      priority: 'medium',
    });
  }

  const hasGeyser = breakdown.some((a) => /geyser|water\s*heater/i.test(a.name));
  if (hasGeyser) {
    suggestions.push({
      title: 'Switch off water heater promptly after use',
      detail: 'High-wattage heating coils (1500W–2000W) add up quickly if left on standby. Using a timer or switching off immediately saves substantial units.',
      priority: 'medium',
    });
  }

  if (summary.monthlyUnits > 200) {
    suggestions.push({
      title: 'Evaluate rooftop solar feasibility',
      detail: `At ${summary.monthlyUnits} kWh/month, a small 1.5–3 kW rooftop solar system could offset a significant share of your daytime and total monthly demand.`,
      priority: 'info',
    });
  }

  if (suggestions.length < 3) {
    suggestions.push({
      title: 'Eliminate standby phantom loads & use natural daylight',
      detail: 'Turn off set-top boxes, chargers, and entertainment strips at the wall socket, and maximize cross-ventilation and daylight before switching on lights.',
      priority: 'low',
    });
  }

  return suggestions;
}

export function calculateHouseholdSummary(appliances, tariffPerUnit = DEFAULT_TARIFF_PER_UNIT) {
  const tariff = Math.max(0, Number(tariffPerUnit) || 0);
  const items = (appliances || []).map((app) => calculateApplianceUsage(app, tariff));

  const rawDaily = items.reduce((acc, item) => acc + (item.wattage * item.quantity * item.hoursPerDay) / 1000, 0);
  const rawMonthly = rawDaily * 30;
  const rawCost = rawMonthly * tariff;

  const breakdown = items
    .map((item) => ({
      ...item,
      percentage: rawMonthly > 0 ? round2((item.monthlyUnits / rawMonthly) * 100) : 0,
    }))
    .sort((a, b) => b.monthlyUnits - a.monthlyUnits);

  const summary = {
    applianceCount: items.length,
    totalQuantity: items.reduce((acc, item) => acc + item.quantity, 0),
    tariffPerUnit: round2(tariff),
    dailyUnits: round2(rawDaily),
    monthlyUnits: round2(rawMonthly),
    monthlyCost: round2(rawCost),
    annualUnits: round2(rawMonthly * 12),
    annualCost: round2(rawCost * 12),
    estimatedCo2KgMonthly: round2(rawMonthly * CO2_KG_PER_KWH_INDIA),
    breakdown,
    topConsumers: breakdown.slice(0, 3),
  };

  summary.suggestions = generateEnergySuggestions(breakdown, summary);
  return summary;
}
