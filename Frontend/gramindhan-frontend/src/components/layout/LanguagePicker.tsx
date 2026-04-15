import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSessionStore } from '../../store/sessionStore';

const LanguagePicker: React.FC = () => {
  const { i18n } = useTranslation();
  const setLanguage = useSessionStore((state) => state.setLanguage);
  
  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    setLanguage(lang, 'manual');
  };

  return (
    <select 
      value={i18n.language} 
      onChange={handleLanguageChange}
      className="bg-transparent text-white focus:outline-none border-b border-dashed border-white cursor-pointer"
    >
      <option value="en" className="text-black">English</option>
      <option value="hi" className="text-black">हिंदी</option>
      <option value="bho" className="text-black">भोजपुरी</option>
      <option value="bn" className="text-black">বাংলা</option>
      <option value="mr" className="text-black">मराठी</option>
    </select>
  );
};

export default LanguagePicker;
