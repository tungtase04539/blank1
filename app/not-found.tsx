'use client';

import { useEffect } from 'react';

export default function NotFound() {
  useEffect(() => {
    // Redirect immediately to the specified URL
    window.location.replace('https://otieu.com/4/10407172');
  }, []);

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      background: '#000'
    }}>
      <p style={{ color: '#fff' }}>Redirecting...</p>
    </div>
  );
}
