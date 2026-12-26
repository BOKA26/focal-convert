/**
 * Normalize Ivory Coast phone numbers to E.164 format (+225...)
 */
export const normalizePhoneCI = (phone: string): string => {
  // Remove all spaces, dashes, dots, parentheses
  let cleaned = phone.replace(/[\s\-\.\(\)]/g, '');
  
  // Depuis 2021, les numéros ivoiriens ont 10 chiffres et gardent leur 0
  if (cleaned.startsWith('0')) {
    return '+225' + cleaned;
  }
  
  // If starts with 225, add +
  if (cleaned.startsWith('225')) {
    return '+' + cleaned;
  }
  
  // If already starts with +225, return as is
  if (cleaned.startsWith('+225')) {
    return cleaned;
  }
  
  // If doesn't start with + or 225, assume it's local without 0
  if (!cleaned.startsWith('+')) {
    return '+225' + cleaned;
  }
  
  return cleaned;
};
