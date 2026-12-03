'use client';

import { useEffect } from 'react';

const OfficeThemeLock = () => {
  useEffect(() => {
    document.documentElement.classList.add('office-lock');
    return () => document.documentElement.classList.remove('office-lock');
  }, []);
  return null;
};

export default OfficeThemeLock;
