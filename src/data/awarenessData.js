/**
 * Renewable Energy Awareness Hub Data
 * Covers Solar, Wind, Biogas & Biomass, Hydropower, Renewable vs Non-Renewable,
 * Conservation Tips, and Interactive Knowledge Quiz.
 */

export const ENERGY_SOURCES = [
  {
    id: 'solar',
    title: 'Solar Energy',
    subtitle: 'Photovoltaic & Solar Thermal Systems',
    image: '/images/energy-solar.jpg',
    badge: 'Most Accessible for Homes',
    summary:
      'Solar energy captures sunlight using photovoltaic (PV) cells or thermal collectors to generate clean electricity and heat without burning fossil fuels.',
    howItWorks:
      'Silicon-based solar PV panels absorb photons from sunlight, releasing electrons to create direct current (DC). An inverter converts DC into alternating current (AC) suitable for household appliances and grid net-metering.',
    applications: [
      'Grid-connected residential rooftop solar (1 kW – 10 kW)',
      'Solar water heaters for homes, hostels, and apartments',
      'Solar street lighting and agricultural water pumps',
      'Off-grid microgrids with battery storage in rural areas',
    ],
    advantages: [
      'Directly lowers monthly household electricity bills',
      'Modular and scalable for individual roofs and apartments',
      'Minimal maintenance (periodic panel cleaning) and 25-year panel life',
      'Zero operational greenhouse gas emissions',
    ],
    limitations: [
      'Generation drops at night and during heavy monsoon or fog',
      'Requires shadow-free rooftop space with suitable orientation',
      'Upfront installation cost requires multi-year payback',
      'Standalone backup requires battery storage, adding cost',
    ],
  },
  {
    id: 'wind',
    title: 'Wind Energy',
    subtitle: 'Onshore, Offshore & Micro-Wind Turbines',
    image: '/images/energy-wind.jpg',
    badge: 'Utility & Regional Scale',
    summary:
      'Wind energy converts kinetic energy from moving air into mechanical power and electricity using aerodynamic rotor blades connected to a generator.',
    howItWorks:
      'Wind flows over curved turbine blades, creating lift that spins a central rotor shaft. A gearbox and generator inside the nacelle convert rotational energy into grid-synchronized electricity.',
    applications: [
      'Utility-scale onshore wind farms in coastal and windy corridors',
      'Hybrid solar-wind parks providing more balanced day-night output',
      'Offshore wind installations with steadier marine wind speeds',
      'Small hybrid wind-solar systems for windy rural institutions',
    ],
    advantages: [
      'Generates power both day and night whenever wind blows',
      'High energy return over turbine lifespan with low running costs',
      'Land beneath onshore turbines can still support agriculture',
      'Complements daytime solar generation on the grid',
    ],
    limitations: [
      'Highly site-specific; urban rooftops rarely have steady wind speeds',
      'Intermittent output requires grid balancing and transmission lines',
      'High capital cost and transport logistics for large blades',
      'Visual and acoustic considerations near residential zones',
    ],
  },
  {
    id: 'biogas',
    title: 'Biogas & Biomass',
    subtitle: 'Anaerobic Digestion & Organic Waste Recovery',
    image: '/images/energy-biogas.jpg',
    badge: 'Circular Waste-to-Energy',
    summary:
      'Biogas and biomass systems convert organic kitchen waste, cattle dung, and crop residue into clean cooking fuel, electricity, and nutrient-rich organic manure.',
    howItWorks:
      'Inside an oxygen-free anaerobic digester, naturally occurring microbes break down wet organic waste to produce methane-rich biogas. The leftover slurry serves as high-grade organic fertilizer.',
    applications: [
      'Family-size biogas digesters for rural cooking fuel',
      'Community or institutional biogas plants for hostels and canteens',
      'Municipal organic waste-to-Compressed Biogas (CBG) facilities',
      'Agricultural residue briquettes and biomass cogeneration',
    ],
    advantages: [
      'Solves organic waste disposal while generating clean fuel',
      'Provides reliable, dispatchable energy independent of weather',
      'Produces organic bio-slurry that reduces chemical fertilizer use',
      'Reduces indoor air pollution compared to firewood or dung cakes',
    ],
    limitations: [
      'Requires consistent daily feedstock (organic waste or dung) and water',
      'Digester performance slows in very cold winter temperatures',
      'Needs dedicated space and regular slurry management',
      'Raw biogas requires scrubbing before powering sensitive engines',
    ],
  },
  {
    id: 'hydro',
    title: 'Hydropower',
    subtitle: 'Run-of-River & Small Hydro Projects',
    image: '/images/energy-hydro.jpg',
    badge: 'Reliable Baseload Power',
    summary:
      'Hydropower harnesses the gravitational flow of water from rivers or reservoirs to spin turbines and generate steady, dispatchable renewable electricity.',
    howItWorks:
      'Flowing or falling water is channeled through a penstock onto turbine blades. The spinning turbine drives a generator, producing electricity that scales with water flow and elevation drop (head).',
    applications: [
      'Small and micro-hydropower (<25 MW) for hilly and remote communities',
      'Run-of-river plants with minimal reservoir footprint',
      'Pumped hydro storage acting as a grid-scale battery for solar and wind',
      'Canal-top and irrigation-drop mini hydro stations',
    ],
    advantages: [
      'High conversion efficiency and steady 24/7 power availability',
      'Fast ramp-up response helps stabilize electricity grids',
      'Long operational lifespan (40–60+ years) once constructed',
      'Small run-of-river units empower remote mountain villages',
    ],
    limitations: [
      'Large dams can displace communities and alter river ecosystems',
      'Seasonal variations in monsoon flow and droughts affect output',
      'Strictly dependent on local topography and water availability',
      'Long permitting and civil construction timelines',
    ],
  },
];

export const RENEWABLE_VS_NONRENEWABLE = [
  {
    aspect: 'Resource Replenishment',
    renewable: 'Naturally replenished on human timescales (sunlight, wind, water cycle, organic waste).',
    nonRenewable: 'Finite geological reserves (coal, petroleum, natural gas) taking millions of years to form.',
  },
  {
    aspect: 'Operational Emissions',
    renewable: 'Near-zero direct greenhouse gas emissions during electricity generation.',
    nonRenewable: 'High CO₂, sulfur dioxide, nitrogen oxides, and particulate matter emissions.',
  },
  {
    aspect: 'Fuel & Operating Cost',
    renewable: 'Free primary resource (sunlight/wind) with predictable low maintenance costs.',
    nonRenewable: 'Ongoing fuel extraction, transport, and volatile global price exposure.',
  },
  {
    aspect: 'Grid Reliability & Storage',
    renewable: 'Variable for solar/wind; increasingly paired with batteries, pumped hydro, and smart grids.',
    nonRenewable: 'Dispatchable baseload power, though plants face fuel supply and cooling water risks.',
  },
  {
    aspect: 'Household Accessibility',
    renewable: 'Households can directly generate power via rooftop solar or community biogas.',
    nonRenewable: 'Centralized generation only; households remain passive bill-paying consumers.',
  },
];

export const CONSERVATION_TIPS = [
  {
    category: 'Cooling & Ventilation',
    tip: 'Set air conditioners to 24°C–26°C and clean filters monthly. Pair with ceiling fans to feel 2–3°C cooler.',
    impact: 'Can reduce cooling electricity consumption by 15–25%.',
  },
  {
    category: 'Appliance Upgrades',
    tip: 'Replace 75W induction ceiling fans with 30W BLDC fans and choose BEE 5-star rated refrigerators and ACs.',
    impact: 'Cuts fan power draw by over 55% in frequently occupied rooms.',
  },
  {
    category: 'Lighting & Daylight',
    tip: 'Use 9W–12W LED bulbs instead of CFLs or incandescent bulbs, and keep curtains open during morning hours.',
    impact: 'LEDs consume up to 80% less energy than incandescent lamps.',
  },
  {
    category: 'Standby & Phantom Loads',
    tip: 'Switch off TVs, microwaves, Wi-Fi boosters, and phone chargers at the wall socket when not needed.',
    impact: 'Eliminates 5–10% silent standby wastage on monthly bills.',
  },
  {
    category: 'Water Heating',
    tip: 'Run electric geysers for 15–20 minutes before use rather than keeping the thermostat cycling all day.',
    impact: 'Prevents high-wattage (2000W) heating losses.',
  },
  {
    category: 'Load Shifting',
    tip: 'For rooftop solar homes, run washing machines, water pumps, and dishwashers between 10 AM and 3 PM.',
    impact: 'Maximizes direct self-consumption of daytime solar generation.',
  },
];

export const AWARENESS_QUIZ = [
  {
    id: 'q1',
    question: 'If a 1,500 W air conditioner runs for 4 hours a day, how many electricity units (kWh) does it consume in 30 days?',
    options: ['60 units', '120 units', '180 units', '240 units'],
    correctIndex: 2,
    explanation: 'Daily units = (1500 × 1 × 4) / 1000 = 6 kWh/day. Over 30 days: 6 × 30 = 180 units (kWh).',
  },
  {
    id: 'q2',
    question: 'What is the primary role of an inverter in a grid-connected rooftop solar PV system?',
    options: [
      'To store rainwater on the roof',
      'To convert Direct Current (DC) from panels into Alternating Current (AC)',
      'To increase the wattage of household appliances',
      'To cool down solar panels during summer',
    ],
    correctIndex: 1,
    explanation: 'Solar panels produce DC electricity. An inverter converts DC into AC power compatible with home wiring and the utility grid.',
  },
  {
    id: 'q3',
    question: 'Which renewable technology converts wet kitchen waste and cattle dung into cooking gas and organic fertilizer?',
    options: ['Run-of-river hydropower', 'Offshore wind turbine', 'Anaerobic biogas digester', 'Geothermal heat pump'],
    correctIndex: 2,
    explanation: 'Anaerobic digesters use microbes in an oxygen-free chamber to produce methane-rich biogas and nutrient-rich bio-slurry.',
  },
  {
    id: 'q4',
    question: 'Roughly how much shadow-free rooftop area is typically used as a planning rule of thumb per 1 kW of solar panels?',
    options: ['1–2 sq. metres', '8–10 sq. metres', '40–50 sq. metres', '100 sq. metres'],
    correctIndex: 1,
    explanation: 'Standard residential solar installations typically require roughly 8–10 sq. metres (~85–100 sq. ft) of shadow-free roof area per kW.',
  },
  {
    id: 'q5',
    question: 'Which daily habit helps maximize direct savings for a home equipped with rooftop solar (without batteries)?',
    options: [
      'Running heavy appliances like washing machines at midnight',
      'Keeping the electric geyser switched on 24 hours a day',
      'Running daytime loads like laundry and water pumping between 10 AM and 3 PM',
      'Covering panels during bright afternoons',
    ],
    correctIndex: 2,
    explanation: 'Solar generation peaks between late morning and mid-afternoon; shifting daytime loads reduces grid imports.',
  },
];
