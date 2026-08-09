import React from 'react';

export default function Toast({ message, type = 'info' }) {
  return (
    <div className={`toast toast-${type}`} role="status">
      {message}
    </div>
  );
}
