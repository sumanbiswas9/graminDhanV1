import React from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-4 text-center">
      <h1 className="text-4xl font-heading text-primary font-bold mb-4">GraminDhan AI</h1>
      <p className="text-lg text-textSecondary mb-8 max-w-md">
        Apne paison ko samajhein. Vernacular FD Advisor for Bharat.
      </p>
      <button 
        onClick={() => navigate('/chat')}
        className="px-8 py-4 bg-primary text-white rounded-full font-bold text-lg shadow-lg hover:bg-primaryLight transition-colors"
      >
        Baat Shuru Karein (Start Chat)
      </button>
    </div>
  );
};

export default HomePage;
