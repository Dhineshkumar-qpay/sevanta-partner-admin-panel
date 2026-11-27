import React from 'react';
import { Toaster } from 'react-hot-toast';

export default function ToastNotification() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: '#FFFFFF',
          color: '#20243A',
          border: '1px solid #E8EAF1',
          borderRadius: '10px',
          fontSize: '13px',
          fontWeight: 500,
          boxShadow: '0 8px 24px rgba(32, 36, 58, 0.08)',
        },
        success: {
          iconTheme: {
            primary: '#16A36A',
            secondary: '#FFFFFF',
          },
        },
        error: {
          iconTheme: {
            primary: '#DC4C4C',
            secondary: '#FFFFFF',
          },
        },
      }}
    />
  );
}
