import React from 'react';

export default function SideBySideImages({ beforeUrl, afterUrl, loading = false }) {
  return (
    React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-6' },
      React.createElement('div', { className: 'bg-white rounded-lg border border-gray-200 p-4 shadow-sm' },
        React.createElement('h3', { className: 'text-sm font-semibold text-gray-800 mb-3' }, 'Before'),
        React.createElement('div', { className: 'aspect-video bg-gray-100 rounded overflow-hidden flex items-center justify-center' },
          loading
            ? React.createElement('div', { className: 'flex flex-col items-center gap-2' },
                React.createElement('div', { className: 'animate-spin rounded-full h-8 w-8 border-b-2 border-primary' }),
                React.createElement('p', { className: 'text-xs text-gray-500' }, 'Loading...')
              )
            : beforeUrl
              ? React.createElement('img', { src: beforeUrl, alt: 'Before photo', className: 'w-full h-full object-cover' })
              : React.createElement('p', { className: 'text-xs text-gray-400' }, 'No before photo')
        )
      ),
      React.createElement('div', { className: 'bg-white rounded-lg border border-gray-200 p-4 shadow-sm' },
        React.createElement('h3', { className: 'text-sm font-semibold text-gray-800 mb-3' }, 'After'),
        React.createElement('div', { className: 'aspect-video bg-gray-100 rounded overflow-hidden flex items-center justify-center' },
          loading
            ? React.createElement('div', { className: 'flex flex-col items-center gap-2' },
                React.createElement('div', { className: 'animate-spin rounded-full h-8 w-8 border-b-2 border-primary' }),
                React.createElement('p', { className: 'text-xs text-gray-500' }, 'Loading...')
              )
            : afterUrl
              ? React.createElement('img', { src: afterUrl, alt: 'After photo', className: 'w-full h-full object-cover' })
              : React.createElement('p', { className: 'text-xs text-gray-400' }, 'No after photo')
        )
      )
    )
  );
}