import React from 'react';

const ConfirmationPage: React.FC = () => {
  return (
    <div className="p-4 h-full flex flex-col bg-background items-center justify-center">
      <div className="w-16 h-16 bg-success rounded-full flex items-center justify-center text-white mb-4">
        ✓
      </div>
      <h2 className="text-2xl font-heading font-bold text-primary mb-2">Badhai Ho!</h2>
      <p className="text-textSecondary text-center max-w-sm mb-6">
        Aapki FD confirm ho gayi hai.
      </p>
    </div>
  );
};

export default ConfirmationPage;
