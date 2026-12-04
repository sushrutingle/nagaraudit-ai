import React from 'react';

export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    React.createElement('div', { className: 'flex flex-col items-center justify-center py-12' },
      React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4', 'aria-label': 'Loading' }),
      React.createElement('p', { className: 'text-gray-600' }, message)
    )
  );
}