import React, { useState } from 'react';
import { HelpCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { useSessionStore } from '../../store/sessionStore';

interface FDQuizCardProps {
  onDismiss?: () => void;
  onResult?: (recommendation: string) => void;
}

interface QuizQuestion {
  id: string;
  question: Record<string, string>;
  options: Array<{
    label: Record<string, string>;
    value: string;
  }>;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'liquidity',
    question: {
      hi: 'Kya aapko ye paisa agale 1 saal mein chahiye?',
      bho: 'Ka raua ke e paisa agle 1 saal mein chahii?',
      bn: 'Apnar ki ei taka agami 1 bochor-e dorkar?',
      mr: 'Tumhala he paise pudchya 1 varshaat lagel ka?',
      en: 'Will you need this money within the next 1 year?',
    },
    options: [
      { label: { hi: 'Haan, zarurat pad sakti hai', en: 'Yes, I might need it', bho: 'Haan, zarurat parr sakta ba', bn: 'Hae, dorkar hote pare', mr: 'Ho, lagel kadachit' }, value: 'yes' },
      { label: { hi: 'Nahi, 1 saal lock kar sakte hain', en: 'No, I can lock for 1 year', bho: 'Naa, 1 saal lock karr sakile', bn: 'Na, 1 bochor lock korte pari', mr: 'Nahi, 1 varsha lock karu shakto' }, value: 'no' },
    ],
  },
  {
    id: 'age',
    question: {
      hi: 'Aapki umar kitni hai?',
      bho: 'Raua ke umar ketna ba?',
      bn: 'Apnar boyosh koto?',
      mr: 'Tumche vay kiti aahe?',
      en: 'What is your age?',
    },
    options: [
      { label: { hi: '60 se kam', en: 'Under 60', bho: '60 se kam', bn: '60 er niche', mr: '60 peksha kam' }, value: 'under60' },
      { label: { hi: '60 ya usse zyada', en: '60 or above', bho: '60 ya ose jaada', bn: '60 ba tar upore', mr: '60 kinva adhik' }, value: '60plus' },
    ],
  },
  {
    id: 'tax',
    question: {
      hi: 'Kya aap income tax mein bachat chahte hain?',
      bho: 'Ka raua income tax mein bachat chahili?',
      bn: 'Apni ki income tax-e sanchay korte chan?',
      mr: 'Tumhala income tax madhye bachat pahije ka?',
      en: 'Do you want to save on income tax?',
    },
    options: [
      { label: { hi: 'Haan, Section 80C bachat chahiye', en: 'Yes, I want 80C savings', bho: 'Haan, 80C ke bachat chahii', bn: 'Hae, 80C sanchay chai', mr: 'Ho, 80C bachat pahije' }, value: 'yes' },
      { label: { hi: 'Nahi, mujhe tax bachat nahi chahiye', en: 'No, I don\'t need tax savings', bho: 'Naa, tax bachat na chahii', bn: 'Na, tax sanchay dorkar nei', mr: 'Nahi, tax bachat nako' }, value: 'no' },
    ],
  },
];

const getRecommendation = (answers: Record<string, string>, language: string): { type: string; title: Record<string, string>; description: Record<string, string> } => {
  if (answers.liquidity === 'yes') {
    return {
      type: 'liquid_alternative',
      title: { hi: 'Liquid Fund ya Savings', en: 'Liquid Fund or Savings', bho: 'Liquid Fund ya Savings', bn: 'Liquid Fund ba Savings', mr: 'Liquid Fund kinva Savings' },
      description: {
        hi: 'Aapko paisa jaldi chahiye toh liquid fund ya savings account zyada sahi rahega. FD mein lock-in period hota hai.',
        en: 'Since you may need money soon, a liquid fund or savings account is better. FDs have a lock-in period.',
        bho: 'Raua ke paisa jaldi chahii toh liquid fund ya savings account jaada thik rahi. FD mein lock-in period hola.',
        bn: 'Apnar taka taaratari dorkar hole liquid fund ba savings account bhalo hobe. FD-te lock-in period thake.',
        mr: 'Tumhala paise lavkar lagel tar liquid fund kinva savings account changla rahil. FD madhye lock-in period asto.',
      },
    };
  }
  if (answers.tax === 'yes') {
    return {
      type: 'tax_saver_fd',
      title: { hi: 'Tax Saver FD (5 saal)', en: 'Tax Saver FD (5 years)', bho: 'Tax Saver FD (5 saal)', bn: 'Tax Saver FD (5 bochor)', mr: 'Tax Saver FD (5 varsha)' },
      description: {
        hi: 'Tax Saver FD mein Section 80C ke tahat ₹1.5 lakh tak ki tax bachat milegi. Lock-in 5 saal ka hai.',
        en: 'Tax Saver FD gives you up to ₹1.5 lakh tax deduction under Section 80C. Lock-in period is 5 years.',
        bho: 'Tax Saver FD mein 80C se ₹1.5 lakh tak tax bachat milat ba. Lock-in 5 saal ba.',
        bn: 'Tax Saver FD-te 80C-r adhine ₹1.5 lakh porjonto tax sanchay paben. Lock-in 5 bochor.',
        mr: 'Tax Saver FD madhye 80C antargat ₹1.5 lakh paryant tax bachat milel. Lock-in 5 varsha.',
      },
    };
  }
  if (answers.age === '60plus') {
    return {
      type: 'senior_fd',
      title: { hi: 'Senior Citizen FD', en: 'Senior Citizen FD', bho: 'Senior Citizen FD', bn: 'Senior Citizen FD', mr: 'Senior Citizen FD' },
      description: {
        hi: 'Buzurgon ko 0.25%–0.50% extra rate milta hai. 12-24 mahine ka tenor best hai!',
        en: 'Senior citizens get 0.25%–0.50% extra interest. 12-24 month tenor is best!',
        bho: 'Buzurg logon ke 0.25%–0.50% extra rate milat ba. 12-24 mahina tenor best ba!',
        bn: 'Prathibeshi naagorikeraa 0.25%–0.50% extra rate paben. 12-24 maas-er tenor best!',
        mr: 'Jyeshtha naagarikaanna 0.25%–0.50% extra rate milto. 12-24 mahinyaancha tenor best!',
      },
    };
  }
  return {
    type: 'standard_fd',
    title: { hi: 'Standard FD', en: 'Standard FD', bho: 'Standard FD', bn: 'Standard FD', mr: 'Standard FD' },
    description: {
      hi: 'Aapke liye regular FD sabse sahi hai. 12 mahine ka tenor best rate deta hai!',
      en: 'A regular FD is best for you. 12-month tenor gives the best rate!',
      bho: 'Raua ke liye regular FD sabse thik ba. 12 mahina ke tenor best rate deta ba!',
      bn: 'Apnar jonyo regular FD sabcheye bhalo. 12 maas-er tenor best rate dey!',
      mr: 'Tumchyasaathi regular FD sarvottam aahe. 12 mahinyaancha tenor best rate deto!',
    },
  };
};

const FDQuizCard: React.FC<FDQuizCardProps> = ({ onDismiss, onResult }) => {
  const language = useSessionStore((s) => s.detectedLanguage);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);

  const handleAnswer = (questionId: string, value: string) => {
    const updatedAnswers = { ...answers, [questionId]: value };
    setAnswers(updatedAnswers);

    if (currentQ < QUIZ_QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      setShowResult(true);
      const rec = getRecommendation(updatedAnswers, language);
      onResult?.(rec.type);
    }
  };

  const recommendation = showResult ? getRecommendation(answers, language) : null;

  return (
    <div
      className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 p-5 shadow-md animate-fade-in"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-700" />
          <h3 className="font-bold text-blue-900 text-lg">
            {language === 'en' ? 'Is FD Right for You?' : 'Kya FD Sahi Hai?'}
          </h3>
        </div>
        {onDismiss && (
          <button onClick={onDismiss} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
        )}
      </div>

      {/* Progress */}
      <div className="flex gap-1 mb-4">
        {QUIZ_QUESTIONS.map((_, idx) => (
          <div
            key={idx}
            className={`h-1.5 flex-1 rounded-full transition-all ${
              idx < currentQ || showResult ? 'bg-blue-600' : idx === currentQ && !showResult ? 'bg-blue-300' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      <>
        {!showResult ? (
          <div
            key={`q-${currentQ}`}
            className="animate-fade-in"
          >
            <p className="text-gray-800 font-medium mb-4">
              {QUIZ_QUESTIONS[currentQ].question[language] || QUIZ_QUESTIONS[currentQ].question['hi']}
            </p>
            <div className="flex flex-col gap-2">
              {QUIZ_QUESTIONS[currentQ].options.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => handleAnswer(QUIZ_QUESTIONS[currentQ].id, opt.value)}
                  className="flex items-center justify-between w-full px-4 py-3 bg-white rounded-xl border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all text-left"
                >
                  <span className="text-sm text-gray-700">
                    {opt.label[language] || opt.label['hi']}
                  </span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </button>
              ))}
            </div>
          </div>
        ) : recommendation ? (
          <div
            className="text-center animate-fade-in"
          >
            <CheckCircle className="w-12 h-12 text-blue-600 mx-auto mb-3" />
            <h4 className="text-xl font-bold text-blue-900 mb-2">
              {recommendation.title[language] || recommendation.title['hi']}
            </h4>
            <p className="text-sm text-gray-700 leading-relaxed">
              {recommendation.description[language] || recommendation.description['hi']}
            </p>
          </div>
        ) : null}
      </>
    </div>
  );
};

export default FDQuizCard;
