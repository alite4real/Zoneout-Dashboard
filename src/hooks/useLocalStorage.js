import { useState, useEffect, useCallback } from 'react';

/**
 * A reusable React hook that works just like useState, except it automatically
 * saves the value to your browser's localStorage and loads it back on refresh.
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        return JSON.parse(item);
      }
    } catch (error) {
      console.warn(`Could not read "${key}" from localStorage:`, error);
    }
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  });

  // Save to localStorage whenever the key or value changes.
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.warn(`Could not save "${key}" to localStorage:`, error);
    }
  }, [key, storedValue]);

  // Listen for changes from other tabs so everything stays in sync.
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key !== key) return;
      try {
        if (event.newValue !== null) {
          setStoredValue(JSON.parse(event.newValue));
        }
      } catch (error) {
        console.warn(`Could not sync "${key}" from another tab:`, error);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  const setValue = useCallback((value) => {
    setStoredValue((prev) => (typeof value === 'function' ? value(prev) : value));
  }, []);

  return [storedValue, setValue];
}
