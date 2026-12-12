/**
 * Default Community Challenges & Green Pledges Seed Data
 * Note: All participation statistics distinguish user-reported actions
 * from verified/measured utility savings.
 */

export const DEFAULT_CHALLENGES = [
  {
    id: 'ch-7day-saver',
    title: '7-Day Household Energy-Saving Challenge',
    category: 'Daily Habits',
    duration: '7 Days',
    points: 50,
    description:
      'Track and reduce avoidable electricity usage across one full week by auditing standby appliances, optimizing fan/AC runtime, and logging your baseline.',
    steps: [
      'Run a baseline calculation in the Energy Calculator',
      'Switch off phantom standby loads at the wall socket for 7 evenings',
      'Set AC thermostat to 24°C–26°C or rely on cross-ventilation when cool',
    ],
    participantCount: 14,
    isSampleSeed: true,
  },
  {
    id: 'ch-switch-off',
    title: 'Switch Off Unused Appliances Week',
    category: 'Phantom Load',
    duration: 'Weekly',
    points: 30,
    description:
      'Make a household habit of turning off lights, fans, monitors, and chargers whenever a room is empty for more than 10 minutes.',
    steps: [
      'Inspect bedrooms, study desk, and living area before leaving',
      'Unplug fully charged laptops and mobile adapters',
    ],
    participantCount: 22,
    isSampleSeed: true,
  },
  {
    id: 'ch-natural-light',
    title: 'Maximize Natural Daylight & Ventilation',
    category: 'Passive Cooling',
    duration: '5 Days',
    points: 25,
    description:
      'Keep curtains open between 8 AM and 5 PM and position study/work desks near windows to cut daytime artificial lighting.',
    steps: [
      'Open blinds and windows in main living rooms every morning',
      'Avoid switching on indoor tube lights during bright daytime hours',
    ],
    participantCount: 18,
    isSampleSeed: true,
  },
  {
    id: 'ch-solar-readiness',
    title: 'Rooftop Solar & Subsidy Readiness Check',
    category: 'Clean Generation',
    duration: 'One-time',
    points: 40,
    description:
      'Assess your roof area, run the Solar Potential Estimator, and review official PM Surya Ghar eligibility requirements with your family.',
    steps: [
      'Check your latest monthly electricity bill units (kWh)',
      'Estimate shadow-free roof area and run the Solar Estimator',
      'Review official documents listed on pmsuryaghar.gov.in',
    ],
    participantCount: 11,
    isSampleSeed: true,
  },
  {
    id: 'ch-share-tip',
    title: 'Share One Renewable Awareness Tip',
    category: 'Community Outreach',
    duration: 'Weekly',
    points: 20,
    description:
      'Discuss one verified renewable energy or conservation tip with a neighbor, classmate, or apartment RWA member.',
    steps: [
      'Pick a fact or conservation tip from the Explore Energy hub',
      'Share it in your family, hostel, or apartment community group',
    ],
    participantCount: 16,
    isSampleSeed: true,
  },
];

export const GREEN_PLEDGE_OPTIONS = [
  'I pledge to set my air conditioner to 24°C or higher and clean filters regularly.',
  'I pledge to switch off lights, fans, and wall sockets when leaving a room.',
  'I pledge to replace failing bulbs with LEDs or standard fans with BLDC fans.',
  'I pledge to evaluate rooftop solar or community clean energy options this year.',
  'I pledge to segregate organic kitchen waste to support composting or biogas.',
];
