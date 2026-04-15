import { useTranslation } from 'react-i18next';

interface QuickChipsProps {
  onSelect: (text: string) => void;
}

const QuickChips = ({ onSelect }: QuickChipsProps) => {
  const { t } = useTranslation();
  
  // Need to get array from translation
  const chips = t('chat.quickChips', { returnObjects: true }) as string[];

  if (!chips || !Array.isArray(chips)) return null;

  return (
    <div className="flex flex-wrap gap-2 p-4 justify-start">
      {chips.map((chip, idx) => (
        <button
          key={idx}
          onClick={() => onSelect(chip)}
          className="bg-white border border-primaryLight text-primary px-4 py-2 rounded-full text-sm font-medium shadow-sm hover:bg-primaryLight hover:text-white transition-colors"
        >
          {chip}
        </button>
      ))}
    </div>
  );
};

export default QuickChips;
