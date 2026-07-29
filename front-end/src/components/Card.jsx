import React from 'react';

export default function Card({ children, className = '' }) {
  return (
    <div className={`bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100/50 dark:border-gray-800/50 transition-colors duration-300 ${className}`}>
      {children}
    </div>
  );
}