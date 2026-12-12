/**
 * Verified Indian Government Renewable Energy Scheme Information
 * Sources: https://pmsuryaghar.gov.in/ and https://mnre.gov.in/
 * Always display last-updated date and direct users to official portals before applying.
 */

export const SCHEMES_LAST_UPDATED = 'December 2026 (Verified against MNRE & PM Surya Ghar official portals)';

export const GOVERNMENT_SCHEMES = [
  {
    id: 'pm-surya-ghar',
    name: 'PM Surya Ghar: Muft Bijli Yojana',
    ministry: 'Ministry of New and Renewable Energy (MNRE), Government of India',
    category: 'Residential Rooftop Solar',
    officialUrl: 'https://pmsuryaghar.gov.in/',
    secondaryUrl: 'https://mnre.gov.in/',
    summary:
      'Flagship central government scheme promoting grid-connected residential rooftop solar installations across India, providing Direct Benefit Transfer (DBT) financial subsidies to eligible households.',
    subsidyDetails: [
      'Up to 2 kW system capacity: ₹30,000 per kW (₹30,000 for 1 kW; ₹60,000 for 2 kW).',
      'Additional capacity from 2 kW to 3 kW: ₹18,000 per kW.',
      'Systems 3 kW and above: Capped at a maximum total subsidy of ₹78,000.',
      'Group Housing Societies / RWAs (common facilities): ₹18,000 per kW up to 500 kW (subject to official guidelines).',
    ],
    eligibility: [
      'Applicant must be an Indian citizen owning a residential house with a roof suitable for solar panels.',
      'Must hold a valid residential electricity connection from the local DISCOM.',
      'Household must not have previously availed any central or state rooftop solar subsidy.',
      'Electricity bill payments should be clear of pending arrears.',
    ],
    documents: [
      'Aadhaar Card of the applicant (linked with an active mobile number for OTP).',
      'Latest electricity bill showing consumer account number, sanctioned load, and applicant name.',
      'PAN Card and Bank Passbook or cancelled cheque (name must match for DBT transfer).',
      'Passport-size photograph of the applicant.',
      'Property ownership proof or NOC (if the electricity meter is not in the applicant’s name).',
    ],
    applicationSteps: [
      'Register on the official National Portal (pmsuryaghar.gov.in) with your State, DISCOM, consumer number, mobile, and email.',
      'Log in and submit the online rooftop solar application form to request technical feasibility approval from your DISCOM.',
      'After feasibility approval, select a vendor registered/empanelled on the portal and install an ALMM-compliant solar system.',
      'Apply for Net Metering on the portal; your DISCOM inspects the plant, installs the net meter, and issues a Commissioning Certificate.',
      'Submit bank account details on the portal after commissioning report upload to receive the subsidy via Direct Benefit Transfer (DBT).',
    ],
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyaan)',
    ministry: 'Ministry of New and Renewable Energy (MNRE), Government of India',
    category: 'Agricultural & Rural Solar',
    officialUrl: 'https://mnre.gov.in/',
    secondaryUrl: 'https://pmkusum.mnre.gov.in/',
    summary:
      'Supports farmers and rural landowners in adopting solar water pumps and decentralized grid-connected solar plants, reducing reliance on diesel irrigation and providing daytime clean power.',
    subsidyDetails: [
      'Component A: Decentralized grid-connected renewable plants (500 kW to 2 MW) on farmer-owned barren/uncultivable land.',
      'Component B: Standalone off-grid solar agriculture pumps (up to 7.5 HP) with 30% Central Financial Assistance (higher in North-East/hill states) alongside state share.',
      'Component C: Solarization of existing grid-connected agriculture pumps and agricultural feeders.',
    ],
    eligibility: [
      'Individual farmers, groups of farmers, cooperatives, panchayats, or Farmer Producer Organizations (FPOs) as specified per component.',
      'Land and irrigation pump eligibility varies by state implementing agency / DISCOM.',
    ],
    documents: [
      'Identity proof (Aadhaar Card) and bank account details.',
      'Land ownership records (for Component A/B) and existing agricultural electricity connection details (for Component C).',
    ],
    applicationSteps: [
      'Check the active state implementing agency notification listed on the official MNRE PM-KUSUM portal.',
      'Apply through your respective State Nodal Agency (SNA) or DISCOM portal—avoid unverified third-party websites.',
      'Complete site verification and state share deposit as guided by the official agency.',
    ],
  },
  {
    id: 'national-bioenergy',
    name: 'National Bioenergy Programme (Biogas & Waste-to-Energy)',
    ministry: 'Ministry of New and Renewable Energy (MNRE), Government of India',
    category: 'Biogas & Clean Cooking / Power',
    officialUrl: 'https://mnre.gov.in/',
    secondaryUrl: 'https://biogas.mnre.gov.in/',
    summary:
      'Promotes family-size and medium-scale biogas plants, biomass briquetting, and waste-to-energy projects to turn cattle dung and organic waste into clean fuel and organic fertilizer.',
    subsidyDetails: [
      'Provides Central Financial Assistance (CFA) based on biogas plant capacity (cubic metres per day) and beneficiary category as notified by MNRE.',
      'Supports both household cooking biogas units and larger institutional/community bio-CNG plants.',
    ],
    eligibility: [
      'Rural households, dairy farmers, gaushalas, institutions, or community bodies with regular organic feedstock and space for a digester.',
    ],
    documents: [
      'Aadhaar Card, bank account details, land/site availability details, and livestock/feedstock confirmation through state nodal departments.',
    ],
    applicationSteps: [
      'Visit the official MNRE Biogas / Bioenergy portal or contact your District Rural Development Agency / State Nodal Agency.',
      'Select an approved plant design and certified turn-key worker/vendor for installation and inspection.',
    ],
  },
];

export const SCHEME_FAQS = [
  {
    question: 'Does GreenConnect process applications or guarantee subsidies?',
    answer:
      'No. GreenConnect is an educational and planning portal. All official applications, vendor selection, net-metering approvals, and subsidy disbursements happen exclusively through official government portals such as pmsuryaghar.gov.in and your local electricity DISCOM.',
  },
  {
    question: 'Can apartment residents benefit from rooftop solar?',
    answer:
      'Individual flat owners rarely own private roof space, but Resident Welfare Associations (RWAs) and Group Housing Societies can explore rooftop solar for common area loads (lifts, corridor lighting, water pumps) under the RWA/GHS provisions of PM Surya Ghar.',
  },
  {
    question: 'What is Net Metering and why is it needed?',
    answer:
      'Net metering uses a bi-directional meter to record both electricity imported from the grid and surplus solar electricity exported to the grid during sunny daytime hours. Billing rules and export tariffs are governed by your state electricity regulator and DISCOM.',
  },
  {
    question: 'How long does it take to receive the rooftop solar subsidy?',
    answer:
      'Under PM Surya Ghar, the subsidy is released via Direct Benefit Transfer (DBT) after the system is installed by an empanelled vendor, inspected by the DISCOM, net-metered, and the commissioning report is approved on the portal.',
  },
];
