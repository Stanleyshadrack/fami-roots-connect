import { useState, useEffect } from 'react';

export interface FamilyLeader {
  id: string;
  userId: string;
  familyId: string;
  assignedBy: string;
  assignedAt: string;
}

const STORAGE_KEY = 'famlink_family_leaders';

export function useFamilyLeaders() {
  const [leaders, setLeaders] = useState<FamilyLeader[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setLeaders(JSON.parse(stored));
    }
  }, []);

  const saveLeaders = (newLeaders: FamilyLeader[]) => {
    setLeaders(newLeaders);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newLeaders));
  };

  const assignLeader = (userId: string, familyId: string, assignedBy: string) => {
    const existing = leaders.find(l => l.userId === userId && l.familyId === familyId);
    if (existing) return existing.id;

    const newLeader: FamilyLeader = {
      id: crypto.randomUUID(),
      userId,
      familyId,
      assignedBy,
      assignedAt: new Date().toISOString(),
    };
    saveLeaders([...leaders, newLeader]);
    return newLeader.id;
  };

  const removeLeader = (userId: string, familyId: string) => {
    const filtered = leaders.filter(l => !(l.userId === userId && l.familyId === familyId));
    saveLeaders(filtered);
  };

  const isLeaderOfFamily = (userId: string, familyId: string): boolean => {
    return leaders.some(l => l.userId === userId && l.familyId === familyId);
  };

  const getFamiliesForLeader = (userId: string): string[] => {
    return leaders.filter(l => l.userId === userId).map(l => l.familyId);
  };

  const getLeadersForFamily = (familyId: string): FamilyLeader[] => {
    return leaders.filter(l => l.familyId === familyId);
  };

  return {
    leaders,
    assignLeader,
    removeLeader,
    isLeaderOfFamily,
    getFamiliesForLeader,
    getLeadersForFamily,
  };
}
