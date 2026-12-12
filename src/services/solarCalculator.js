/**
 * Rooftop Solar Potential and Savings Estimator
 * Uses transparent, user-configurable assumptions and clearly labels
 * all outputs as preliminary estimates.
 */

import { round2 } from './energyCalculator.js';

export const SOLAR_LOCATION_PRESETS = [
  {
    id: 'west-arid',
    label: 'Western & Arid Regions (e.g., Rajasthan, Gujarat)',
    unitsPerKwPerDay: 4.5,
    note: 'High solar irradiance (~300+ sunny days/year)',
  },
  {
    id: 'south-central',
    label: 'Southern & Central India (e.g., Maharashtra, Karnataka, Telangana, TN)',
    unitsPerKwPerDay: 4.2,
    note: 'Strong year-round solar yield with moderate monsoon dip',
  },
  {
    id: 'north-plains',
    label: 'Northern Plains (e.g., Delhi NCR, UP, Haryana, Punjab)',
    unitsPerKwPerDay: 3.9,
    note: 'High summer generation; lower winter/fog generation',
  },
  {
    id: 'east-coastal',
    label: 'Eastern, Coastal & High-Rainfall Regions (e.g., Kerala, WB, Odisha, NE)',
    unitsPerKwPerDay: 3.6,
    note: 'Higher monsoon cloud cover reduces annual average yield',
  },
];

export const DEFAULT_SOLAR_ASSUMPTIONS = {
  areaPerKwSqM: 10, // ~10 sq. metres of shadow-free roof per 1 kW system
  unitsPerKwPerDay: 4.2, // kWh generated per kW per day (averaged across the year)
  costPerKw: 55000, // Indicative residential benchmark cost in INR per kW
  co2KgPerKwh: 0.82, // Indicative grid emission factor
};

/**
 * Indicative PM Surya Ghar Central Financial Assistance (CFA) reference
 * for residential grid-connected rooftop solar.
 * Not guaranteed — actual eligibility depends on official portal verification.
 */
export function getIndicativeSubsidyReference(capacityKw) {
  if (capacityKw <= 0) return 0;
  if (capacityKw <= 2) {
    return round2(capacityKw * 30000);
  }
  if (capacityKw < 3) {
    return round2(2 * 30000 + (capacityKw - 2) * 18000);
  }
  return 78000;
}

export function validateSolarInputs(inputs) {
  const errors = {};
  const monthlyUnits = Number(inputs?.monthlyUnits);
  const rooftopAreaSqM = Number(inputs?.rooftopAreaSqM);
  const tariffPerUnit = Number(inputs?.tariffPerUnit);
  const areaPerKwSqM = Number(inputs?.areaPerKwSqM);
  const unitsPerKwPerDay = Number(inputs?.unitsPerKwPerDay);
  const costPerKw = Number(inputs?.costPerKw);

  if (!Number.isFinite(monthlyUnits) || monthlyUnits <= 0 || monthlyUnits > 50000) {
    errors.monthlyUnits = 'Monthly consumption must be between 1 and 50,000 kWh.';
  }
  if (!Number.isFinite(rooftopAreaSqM) || rooftopAreaSqM <= 0 || rooftopAreaSqM > 20000) {
    errors.rooftopAreaSqM = 'Available rooftop area must be between 1 and 20,000 sq. metres.';
  }
  if (!Number.isFinite(tariffPerUnit) || tariffPerUnit <= 0 || tariffPerUnit > 50) {
    errors.tariffPerUnit = 'Electricity cost per unit must be between ₹0.50 and ₹50.';
  }
  if (!Number.isFinite(areaPerKwSqM) || areaPerKwSqM < 5 || areaPerKwSqM > 25) {
    errors.areaPerKwSqM = 'Roof area per kW assumption must be between 5 and 25 m².';
  }
  if (!Number.isFinite(unitsPerKwPerDay) || unitsPerKwPerDay < 1.5 || unitsPerKwPerDay > 7) {
    errors.unitsPerKwPerDay = 'Daily generation assumption must be between 1.5 and 7 kWh/kW/day.';
  }
  if (!Number.isFinite(costPerKw) || costPerKw < 20000 || costPerKw > 150000) {
    errors.costPerKw = 'Indicative cost per kW must be between ₹20,000 and ₹1,50,000.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function estimateSolarPotential(inputs) {
  const monthlyUnits = Number(inputs.monthlyUnits);
  const rooftopAreaSqM = Number(inputs.rooftopAreaSqM);
  const tariffPerUnit = Number(inputs.tariffPerUnit);
  const areaPerKwSqM = Number(inputs.areaPerKwSqM ?? DEFAULT_SOLAR_ASSUMPTIONS.areaPerKwSqM);
  const unitsPerKwPerDay = Number(inputs.unitsPerKwPerDay ?? DEFAULT_SOLAR_ASSUMPTIONS.unitsPerKwPerDay);
  const costPerKw = Number(inputs.costPerKw ?? DEFAULT_SOLAR_ASSUMPTIONS.costPerKw);
  const locationLabel = inputs.locationLabel || 'Custom / Regional Average';

  const monthlyGenerationPerKw = unitsPerKwPerDay * 30;
  const demandBasedKw = monthlyUnits / monthlyGenerationPerKw;
  const maxAreaKw = rooftopAreaSqM / areaPerKwSqM;

  // Round down/nearest 0.5 kW within roof limit; minimum 0 if roof cannot fit even 0.5 kW
  const rawRecommendedKw = Math.min(demandBasedKw, maxAreaKw);
  const recommendedCapacityKw =
    rawRecommendedKw < 0.5 ? 0 : Math.floor(rawRecommendedKw * 2) / 2 || 0.5;

  const areaLimited = demandBasedKw > maxAreaKw;
  const potentialMonthlyGeneration = recommendedCapacityKw * monthlyGenerationPerKw;
  const offsetUnits = Math.min(monthlyUnits, potentialMonthlyGeneration);
  const offsetPercentage = monthlyUnits > 0 ? Math.min(100, (offsetUnits / monthlyUnits) * 100) : 0;

  const currentMonthlyBill = monthlyUnits * tariffPerUnit;
  const estimatedMonthlySavings = offsetUnits * tariffPerUnit;
  const remainingMonthlyBill = Math.max(0, currentMonthlyBill - estimatedMonthlySavings);

  const indicativeGrossCost = recommendedCapacityKw * costPerKw;
  const indicativeSubsidyRef = getIndicativeSubsidyReference(recommendedCapacityKw);
  const indicativeNetCost = Math.max(0, indicativeGrossCost - indicativeSubsidyRef);

  const annualSavings = estimatedMonthlySavings * 12;
  const paybackYearsGross = annualSavings > 0 ? indicativeGrossCost / annualSavings : null;
  const paybackYearsWithRefSubsidy = annualSavings > 0 ? indicativeNetCost / annualSavings : null;

  const estimatedCo2OffsetKgMonthly = offsetUnits * DEFAULT_SOLAR_ASSUMPTIONS.co2KgPerKwh;

  let potentialLevel = 'Moderate';
  let potentialReason = 'Your rooftop area and consumption align well for solar adoption.';
  if (recommendedCapacityKw === 0) {
    potentialLevel = 'Insufficient Roof Area';
    potentialReason = `Available area (${rooftopAreaSqM} m²) is below the ${round2(areaPerKwSqM * 0.5)} m² needed for a 0.5 kW starter system under current assumptions.`;
  } else if (offsetPercentage >= 80 && !areaLimited) {
    potentialLevel = 'High';
    potentialReason = 'Your shadow-free rooftop area can support a system offsetting 80%+ of monthly usage.';
  } else if (areaLimited) {
    potentialLevel = 'Space-Constrained';
    potentialReason = `Your consumption suggests ~${round2(demandBasedKw)} kW, while roof space supports up to ${round2(maxAreaKw)} kW.`;
  }

  const suggestions = [];
  if (recommendedCapacityKw === 0) {
    suggestions.push('Consider high-efficiency solar water heating or community/shared solar options if individual roof space is too small.');
  } else {
    if (areaLimited) {
      suggestions.push('Prioritize energy-efficient appliances (BLDC fans, 5-star AC/fridge) to reduce demand alongside your space-constrained solar setup.');
    }
    if (recommendedCapacityKw >= 1) {
      suggestions.push('Verify roof structural strength, south-facing unshaded area, and DISCOM sanctioned load before requesting vendor quotes.');
    }
    suggestions.push('Check net-metering or gross-metering policies with your local electricity DISCOM to understand how surplus daytime generation is credited.');
  }

  return {
    inputs: {
      monthlyUnits: round2(monthlyUnits),
      rooftopAreaSqM: round2(rooftopAreaSqM),
      tariffPerUnit: round2(tariffPerUnit),
      locationLabel,
      areaPerKwSqM: round2(areaPerKwSqM),
      unitsPerKwPerDay: round2(unitsPerKwPerDay),
      costPerKw: round2(costPerKw),
    },
    recommendedCapacityKw: round2(recommendedCapacityKw),
    demandBasedKw: round2(demandBasedKw),
    maxAreaKw: round2(maxAreaKw),
    areaLimited,
    potentialMonthlyGeneration: round2(potentialMonthlyGeneration),
    currentMonthlyBill: round2(currentMonthlyBill),
    estimatedMonthlySavings: round2(estimatedMonthlySavings),
    remainingMonthlyBill: round2(remainingMonthlyBill),
    annualSavings: round2(annualSavings),
    offsetPercentage: round2(offsetPercentage),
    indicativeGrossCost: round2(indicativeGrossCost),
    indicativeSubsidyRef: round2(indicativeSubsidyRef),
    indicativeNetCost: round2(indicativeNetCost),
    paybackYearsGross: paybackYearsGross ? round2(paybackYearsGross) : null,
    paybackYearsWithRefSubsidy: paybackYearsWithRefSubsidy ? round2(paybackYearsWithRefSubsidy) : null,
    estimatedCo2OffsetKgMonthly: round2(estimatedCo2OffsetKgMonthly),
    potentialLevel,
    potentialReason,
    suggestions,
    comparisonChart: [
      {
        name: 'Current Grid Bill',
        cost: round2(currentMonthlyBill),
        units: round2(monthlyUnits),
      },
      {
        name: 'Estimated After Solar',
        cost: round2(remainingMonthlyBill),
        units: round2(Math.max(0, monthlyUnits - potentialMonthlyGeneration)),
      },
    ],
  };
}
