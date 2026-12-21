export interface EssentialPillar {
  id: string;
  title: string;
  description: string;
}

export interface EmergencyHelpline {
  label: string;
  number: string;
}

export const ESSENTIAL_PILLARS: EssentialPillar[] = [
  {
    id: 'transport',
    title: 'Local Transport & Last-Mile',
    description:
      'Use Indian Railways (IRCTC) and state buses for intercity routes. At heritage hubs, prefer pre-paid airport/station booths, metro rail, or metered auto-rickshaws.',
  },
  {
    id: 'payments',
    title: 'UPI, Cards & Small Cash',
    description:
      'UPI (BHIM, GPay, PhonePe) is widely accepted across India. Always carry ₹500–₹1,500 in small notes (₹20/₹50/₹100) for rural forts, shoe-keepers, and local ferries.',
  },
  {
    id: 'etiquette',
    title: 'Temple & Monument Etiquette',
    description:
      'Remove footwear before entering sacred sanctums, wear modest attire covering shoulders and knees, and follow ASI bans on flash photography, tripods, and drones.',
  },
  {
    id: 'helplines',
    title: 'Emergency Helplines (Verify Live)',
    description:
      'Keep key national emergency, tourist support, and railway helpline numbers accessible offline before entering remote heritage regions.',
  },
];

export const EMERGENCY_HELPLINES: EmergencyHelpline[] = [
  { label: 'National Emergency', number: '112' },
  { label: 'Incredible India Tourist Helpline', number: '1800-11-1363 / 1363' },
  { label: 'Railway Assistance', number: '139' },
];
