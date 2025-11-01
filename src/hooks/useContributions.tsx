import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';

export interface Contribution {
  id: string;
  memberId: string;
  memberName: string;
  projectId: string;
  projectName: string;
  amount: number;
  message?: string;
  date: string;
}

const getStorageKey = (userId: string) => `famlink_contributions_${userId}`;

export const useContributions = () => {
  const { user } = useAuth();
  const [contributions, setContributions] = useState<Contribution[]>([]);

  useEffect(() => {
    if (!user) {
      setContributions([]);
      return;
    }
    
    const stored = localStorage.getItem(getStorageKey(user.id));
    if (stored) {
      setContributions(JSON.parse(stored));
    } else {
      setContributions([]);
    }
  }, [user]);

  const saveContributions = (newContributions: Contribution[]) => {
    if (!user) return;
    setContributions(newContributions);
    localStorage.setItem(getStorageKey(user.id), JSON.stringify(newContributions));
  };

  const addContribution = (contribution: Omit<Contribution, 'id' | 'date'>) => {
    const newContribution: Contribution = {
      ...contribution,
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
    };
    saveContributions([newContribution, ...contributions]);
    return newContribution.id;
  };

  const deleteContribution = (id: string) => {
    saveContributions(contributions.filter(c => c.id !== id));
  };

  const getContributionsForMember = (memberId: string) => {
    return contributions.filter(c => c.memberId === memberId);
  };

  const getMemberTotalContributions = (memberId: string) => {
    return contributions
      .filter(c => c.memberId === memberId)
      .reduce((total, c) => total + c.amount, 0);
  };

  const getProjectContributions = (projectId: string) => {
    return contributions.filter(c => c.projectId === projectId);
  };

  const getProjectTotal = (projectId: string) => {
    return contributions
      .filter(c => c.projectId === projectId)
      .reduce((total, c) => total + c.amount, 0);
  };

  return {
    contributions,
    addContribution,
    deleteContribution,
    getContributionsForMember,
    getMemberTotalContributions,
    getProjectContributions,
    getProjectTotal,
  };
};
