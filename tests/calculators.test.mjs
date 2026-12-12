import assert from 'node:assert/strict';
import {
  calculateApplianceUsage,
  calculateHouseholdSummary,
  validateAppliance,
  SAMPLE_APPLIANCES,
} from '../src/services/energyCalculator.js';
import {
  estimateSolarPotential,
  validateSolarInputs,
  getIndicativeSubsidyReference,
} from '../src/services/solarCalculator.js';

// 1. Appliance formula: (Wattage * Quantity * Hours) / 1000 * 30
const fan = calculateApplianceUsage({ name: 'Fan', wattage: 75, quantity: 2, hoursPerDay: 10 }, 8);
assert.equal(fan.dailyUnits, 1.5);
assert.equal(fan.monthlyUnits, 45);
assert.equal(fan.monthlyCost, 360);

// 2. Household summary aggregation
const summary = calculateHouseholdSummary(SAMPLE_APPLIANCES, 7.5);
assert.equal(summary.dailyUnits, 14.32);
assert.equal(summary.monthlyUnits, 429.51);
assert.ok(Math.abs(summary.monthlyUnits - summary.dailyUnits * 30) < 0.2);
assert.ok(summary.topConsumers.length === 3);
assert.ok(summary.topConsumers[0].monthlyUnits >= summary.topConsumers[1].monthlyUnits);

// 3. Appliance input validation
assert.equal(validateAppliance({ name: '', wattage: 100, quantity: 1, hoursPerDay: 5 }).valid, false);
assert.equal(validateAppliance({ name: 'AC', wattage: 1500, quantity: 1, hoursPerDay: 25 }).valid, false);
assert.equal(validateAppliance({ name: 'AC', wattage: 1500, quantity: 1, hoursPerDay: 6 }).valid, true);

// 4. Solar estimation & subsidy reference
assert.equal(getIndicativeSubsidyReference(1), 30000);
assert.equal(getIndicativeSubsidyReference(2), 60000);
assert.equal(getIndicativeSubsidyReference(3), 78000);
assert.equal(getIndicativeSubsidyReference(5), 78000);

const solarValid = validateSolarInputs({
  monthlyUnits: 300,
  rooftopAreaSqM: 35,
  tariffPerUnit: 8,
  areaPerKwSqM: 10,
  unitsPerKwPerDay: 4.0,
  costPerKw: 55000,
});
assert.equal(solarValid.valid, true);

const solar = estimateSolarPotential({
  monthlyUnits: 300,
  rooftopAreaSqM: 35,
  tariffPerUnit: 8,
  areaPerKwSqM: 10,
  unitsPerKwPerDay: 4.0,
  costPerKw: 55000,
  locationLabel: 'Test Zone',
});
// 300 / (4 * 30) = 2.5 kW; 35 / 10 = 3.5 kW -> recommended = 2.5 kW
assert.equal(solar.recommendedCapacityKw, 2.5);
assert.equal(solar.potentialMonthlyGeneration, 300);
assert.equal(solar.estimatedMonthlySavings, 2400);
assert.equal(solar.indicativeGrossCost, 137500);

console.log('All calculator unit tests passed!');
