import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import hi from './locales/hi.json';
import en from './locales/en.json';
import bho from './locales/bho.json';
import bn from './locales/bn.json';
import mr from './locales/mr.json';

i18n.use(initReactI18next).init({
  resources: {
    hi: { translation: hi },
    en: { translation: en },
    bho: { translation: bho },
    bn: { translation: bn },
    mr: { translation: mr },
  },
  lng: 'hi',
  fallbackLng: 'hi',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
