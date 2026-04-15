import React from 'react';
import { Globe } from 'lucide-react';
import LanguagePicker from './LanguagePicker';

const Header: React.FC = () => {
  return (
    <header className="bg-primary text-white p-4 shadow-md flex justify-between items-center z-10 w-full relative">
      <div className="font-heading font-bold text-xl">GraminDhan</div>
      <div className="flex items-center gap-2 bg-primaryLight px-3 py-1.5 rounded">
        <Globe size={18} />
        <LanguagePicker />
      </div>
    </header>
  );
};

export default Header;
