import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';

export interface Family {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  createdAt: string;
  isActive: boolean;
}

const STORAGE_KEY = 'famlink_families';

export function useFamilies() {
  const { user } = useAuth();
  const [families, setFamilies] = useState<Family[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setFamilies(JSON.parse(stored));
    } else {
      // Initialize with default family
      const defaultFamily: Family = {
        id: '1',
        name: 'Family 1',
        description: 'The founding family',
        createdBy: 'system',
        createdAt: new Date().toISOString(),
        isActive: true,
      };
      setFamilies([defaultFamily]);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([defaultFamily]));
    }
  }, []);

  const saveFamilies = (newFamilies: Family[]) => {
    setFamilies(newFamilies);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newFamilies));
  };

  const addFamily = (family: Omit<Family, 'id' | 'createdAt'>) => {
    if (!user) return null;
    const newFamily: Family = {
      ...family,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    saveFamilies([...families, newFamily]);
    return newFamily.id;
  };

  const updateFamily = (id: string, updates: Partial<Family>) => {
    const updatedFamilies = families.map(f => 
      f.id === id ? { ...f, ...updates } : f
    );
    saveFamilies(updatedFamilies);
  };

  const deleteFamily = (id: string) => {
    const filteredFamilies = families.filter(f => f.id !== id);
    saveFamilies(filteredFamilies);
  };

  const getFamilyById = (id: string) => {
    return families.find(f => f.id === id);
  };

  return {
    families,
    addFamily,
    updateFamily,
    deleteFamily,
    getFamilyById,
  };
}
