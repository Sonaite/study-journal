import React from 'react';

export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="w-full space-y-1">
      {label && (
        <label className="text-xs font-bold uppercase tracking-wider text-gray-400 block">
          {label}
        </label>
      )}
      <input
        className={`w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue outline-none transition-all placeholder:text-gray-400 dark:text-white ${
          error ? 'border-feedback-danger focus:ring-feedback-danger/20 focus:border-feedback-danger' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs font-semibold text-feedback-danger">{error}</p>}
    </div>
  );
}