"use client";
import { useState, useEffect } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  // 1. Start with the default value (avoids Next.js server crash)
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  // 2. ONLY read from localStorage after the component mounts on the client
  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch (error) {
      console.error("Error reading localStorage", error);
    }
  }, [key]);

  // 3. Create a custom setter function that updates React state AND localStorage
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // Allow value to be a function (just like regular useState)
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      
      // Update React state
      setStoredValue(valueToStore);
      
      // Update localStorage
      if (typeof window !== "undefined") {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error("Error setting localStorage", error);
    }
  };

  return [storedValue, setValue] as const;
}