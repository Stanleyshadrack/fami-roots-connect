import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';

export interface Relationship {
  id: string;
  person1Id: string;
  person1Name: string;
  person2Id: string;
  person2Name: string;
  relationshipType: string;
}

const getStorageKey = (userId: string) => `famlink_relationships_${userId}`;

export const useRelationships = () => {
  const { user } = useAuth();
  const [relationships, setRelationships] = useState<Relationship[]>([]);

  useEffect(() => {
    if (!user) {
      setRelationships([]);
      return;
    }
    
    const stored = localStorage.getItem(getStorageKey(user.id));
    if (stored) {
      setRelationships(JSON.parse(stored));
    } else {
      setRelationships([]);
    }
  }, [user]);

  const saveRelationships = (newRelationships: Relationship[]) => {
    if (!user) return;
    setRelationships(newRelationships);
    localStorage.setItem(getStorageKey(user.id), JSON.stringify(newRelationships));
  };

  const addRelationship = (relationship: Omit<Relationship, 'id'>) => {
    const newRelationship = {
      ...relationship,
      id: crypto.randomUUID(),
    };
    saveRelationships([...relationships, newRelationship]);
  };

  const deleteRelationship = (id: string) => {
    saveRelationships(relationships.filter(r => r.id !== id));
  };

  const getRelationshipsForPerson = (personId: string) => {
    return relationships.filter(
      r => r.person1Id === personId || r.person2Id === personId
    );
  };

  return {
    relationships,
    addRelationship,
    deleteRelationship,
    getRelationshipsForPerson,
  };
};
