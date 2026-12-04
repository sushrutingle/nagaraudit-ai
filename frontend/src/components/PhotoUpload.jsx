import React from 'react';

export default function PhotoUpload({ onUpload, accepted = 'image/*', multiple = true, className = '' }) {
  const [files, setFiles] = React.useState([]);
  const [dragging, setDragging] = React.useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    setFiles((prev) => [...prev, ...droppedFiles]);
    if (onUpload) onUpload(droppedFiles);
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...selectedFiles]);
    if (onUpload) onUpload(selectedFiles);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    React.createElement('div', { className: `relative border-2 border-dashed border-gray-300 rounded-lg p-6 text-center ${dragging ? 'border-primary bg-blue-50' : ''} ${className}` },
      React.createElement('div', { className: 'absolute top-0 right-0 p-2 bg-primary text-white rounded-bl-lg', 'aria-label': 'Drag and drop area' },
        React.createElement('span', { className: 'text-sm font-medium' }, 'Drop photos here')
      ),
      React.createElement('input', {
        type: 'file',
        accept: accepted,
        multiple: multiple,
        className: 'sr-only',
        id: 'photo-upload',
        onChange: handleFileSelect,
        'aria-label': 'Select photos to upload',
      }),
      React.createElement('label', {
        htmlFor: 'photo-upload',
        onDragOver: (e) => { e.preventDefault(); setDragging(true); },
        onDragLeave: () => setDragging(false),
        onDrop: handleDrop,
        className: 'cursor-pointer',
      },
        React.createElement('div', { className: 'space-y-2' },
          React.createElement('svg', { className: 'mx-auto h-12 w-12 text-gray-400', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
            React.createElement('path', { strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: '2', d: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' }),
          ),
          React.createElement('p', { className: 'text-sm text-gray-600' }, 'Click to upload or drag and drop'),
          React.createElement('p', { className: 'text-xs text-gray-500' }, 'PNG, JPG up to 10MB')
        )
      ),
      files.length > 0 && React.createElement('div', { className: 'mt-4 space-y-2' },
        React.createElement('p', { className: 'text-xs font-medium text-gray-500' }, `Selected: ${files.length} file(s)`),
        React.createElement('div', { className: 'flex flex-wrap gap-2' },
          files.map((file, i) =>
            React.createElement('div', { key: i, className: 'flex items-center gap-2 px-3 py-1 bg-gray-100 rounded border border-gray-200' },
              React.createElement('span', { className: 'text-xs text-gray-700 truncate', maxWidth: '200px' }, file.name),
              React.createElement('button', {
                onClick: () => removeFile(i),
                className: 'text-xs text-red-600 hover:text-red-800',
                'aria-label': `Remove ${file.name}`,
              },
                '×'
              )
            )
          )
        )
      )
    )
  );
}