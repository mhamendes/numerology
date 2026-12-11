import { UTCDate } from '@date-fns/utc';

export const PHONE_NUMBER = '+351935625353';
export const CONTACT_EMAIL = 'contact@drcosmicnumbers.com';
export const BRAND_NAME = 'Dr Cosmic° Numbēr °1';
export const [BRAND_FIRST_NAME, BRAND_LAST_NAME] = ['DrCosmic°', 'Numbēr°1'];
export const BRAND_ADDRESS = [
  'Rua Joaquim Ribeiro da Costa, 100, 201',
  'Palmares - Belo Horizonte - Brasil',
  'CEP: 31160-490',
];
export const JOINED_BRAND_ADDRESS = BRAND_ADDRESS.join(', ');
export const BRAND_WEBSITE = 'https://www.drcosmicnumbers.com';
export const BRAND_FACEBOOK_PAGE =
  'https://www.facebook.com/people/Dr-Cosmic-Number-1/61576339460848/';
export const BRAND_INSTAGRAM_PAGE =
  'https://www.instagram.com/drcosmicnumber1/';
export const BRAND_INSTAGRAM_USERNAME = '@drcosmicnumber1';

export function getWhatsAppLink(message: string) {
  return `https://api.whatsapp.com/send?phone=${PHONE_NUMBER}&text=${message}`;
}

export const TODAY_FULL_DATE = new UTCDate();
export const CURRENT_YEAR = TODAY_FULL_DATE.getFullYear();
export const CURRENT_MONTH = TODAY_FULL_DATE.getMonth() + 1;
export const CURRENT_DAY = TODAY_FULL_DATE.getDate();
