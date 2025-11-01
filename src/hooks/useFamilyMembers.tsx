import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';

export interface FamilyMember {
  id: string;
  familyId: string;
  name: string;
  role: string;
  generation: number;
  email: string;
  phone: string;
  initials: string;
}

const STORAGE_KEY = 'famlink_all_members';

const defaultMembers: FamilyMember[] = [
  {
    id: "1",
    familyId: "1",
    name: "James Anderson",
    role: "Chairperson",
    generation: 2,
    email: "james.anderson@family.com",
    phone: "+1 234 567 890",
    initials: "JA"
  },
  {
    id: "2",
    familyId: "1",
    name: "Maria Rodriguez",
    role: "Treasurer",
    generation: 2,
    email: "maria.rodriguez@family.com",
    phone: "+1 234 567 891",
    initials: "MR"
  },
  {
    id: "3",
    familyId: "1",
    name: "David Chen",
    role: "Secretary",
    generation: 3,
    email: "david.chen@family.com",
    phone: "+1 234 567 892",
    initials: "DC"
  },
  {
    id: "4",
    familyId: "1",
    name: "Sarah Johnson",
    role: "Member",
    generation: 3,
    email: "sarah.johnson@family.com",
    phone: "+1 234 567 893",
    initials: "SJ"
  },
  {
    id: "5",
    familyId: "1",
    name: "Michael Brown",
    role: "Member",
    generation: 4,
    email: "michael.brown@family.com",
    phone: "+1 234 567 894",
    initials: "MB"
  },
  {
    id: "6",
    familyId: "1",
    name: "Emily Davis",
    role: "Member",
    generation: 4,
    email: "emily.davis@family.com",
    phone: "+1 234 567 895",
    initials: "ED"
  },
];

export function useFamilyMembers() {
  const [members, setMembers] = useState<FamilyMember[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setMembers(JSON.parse(stored));
    } else {
      // Initialize with default members
      setMembers(defaultMembers);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultMembers));
    }
  }, []);

  const saveMembers = (newMembers: FamilyMember[]) => {
    setMembers(newMembers);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newMembers));
  };

  const addMember = (member: Omit<FamilyMember, 'id'>) => {
    const newMember: FamilyMember = {
      ...member,
      id: Date.now().toString(),
    };
    saveMembers([...members, newMember]);
    return newMember.id;
  };

  const getMembersForFamily = (familyId: string) => {
    return members.filter(m => m.familyId === familyId);
  };

  const updateMember = (id: string, updates: Partial<FamilyMember>) => {
    const updatedMembers = members.map(m => 
      m.id === id ? { ...m, ...updates } : m
    );
    saveMembers(updatedMembers);
  };

  const deleteMember = (id: string) => {
    const filteredMembers = members.filter(m => m.id !== id);
    saveMembers(filteredMembers);
  };

  return {
    members,
    addMember,
    updateMember,
    deleteMember,
    getMembersForFamily,
  };
}
