import React from 'react';

const HeartIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-rose-500">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>
);

const Header: React.FC = () => {
  return (
    <header className="bg-slate-800/50 backdrop-blur-sm p-4 border-b border-slate-700 shadow-lg sticky top-0 z-10">
      <div className="container mx-auto flex items-center justify-center space-x-3">
        <HeartIcon />
        <h1 className="text-xl font-bold text-white tracking-wider">
          Chat with AI Dame
        </h1>
         <HeartIcon />
      </div>
    </header>
  );
};

export default Header;
