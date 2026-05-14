import PharmacySettings from '../models/PharmacySettings';

export const seedPharmacySettings = async () => {
  try {
    const settings = [
      { key: 'pharmacy_phone',    value: '+91 98765 43210',           label: 'Phone number' },
      { key: 'pharmacy_whatsapp', value: '919876543210',            label: 'WhatsApp number (no +)' },
      { key: 'pharmacy_email',    value: 'support@nexuspharmacy.com', label: 'Support email' },
      { key: 'pharmacy_hours',    value: 'Mon–Sat, 9:00 AM – 9:00 PM', label: 'Working hours' },
      { key: 'review_time',       value: '30 minutes',              label: 'Avg prescription review time' },
      { key: 'pharmacist_name',   value: 'Nexus Pharmacy Team',     label: 'Pharmacist display name' },
      { key: 'is_available',      value: 'true',                    label: 'Currently available' },
    ];

    await PharmacySettings.bulkWrite(
      settings.map(s => ({
        updateOne: {
          filter: { key: s.key },
          update: { $setOnInsert: s },
          upsert: true,
        }
      })),
      { ordered: false }
    );
    
    console.log('✅ Pharmacy settings seeded successfully');
  } catch (err: any) {
    if (err.code !== 11000) {
      console.warn('⚠️ Seeding pharmacy settings failed:', err.message);
    }
  }
};
