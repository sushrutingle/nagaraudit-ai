import React from 'react';

export default function ErrorBoundary({ children, title = 'Something went wrong' }) {
  const [hasError, setHasError] = React.useState(false);
  const [error, setError] = React.useState(null);

  if (hasError) {
    return (
      React.createElement('div', { className: 'bg-white rounded-lg border border-red-200 p-6' },
        React.createElement('h2', { className: 'text-red-800 font-semibold mb-2' }, title),
        React.createElement('p', { className: 'text-gray-600 mb-4' }, error?.message || 'An unexpected error occurred'),
        React.createElement('button', {
          onClick: () => {
            setHasError(false);
            setError(null);
          },
          className: 'px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors',
        },
          'Try Again'
        )
      )
    );
  }

  return children;
}

ErrorBoundary.getDerivedStateFromError = (error) => ({ hasError: true, error });