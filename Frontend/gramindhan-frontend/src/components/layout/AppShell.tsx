import React from 'react';
import Header from './Header';

interface AppShellProps {
  children: React.ReactNode;
}

const AppShell: React.FC<AppShellProps> = ({ children }) => {
  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-background shadow-2xl overflow-hidden relative">
      <Header />
      <main className="flex-1 overflow-hidden relative">
        {children}
      </main>
    </div>
  );
};

export default AppShell;
