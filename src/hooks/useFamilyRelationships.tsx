import { useState, useEffect } from 'react';

export type RelationshipStatus = 'pending' | 'approved' | 'rejected';

export interface FamilyRelationship {
  id: string;
  family1Id: string;
  family2Id: string;
  relationshipType: string;
  description: string;
  status: RelationshipStatus;
  createdBy: string;
  createdAt: string;
  approvedBy?: string[];
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
}

const STORAGE_KEY = 'famlink_family_relationships';

export function useFamilyRelationships() {
  const [relationships, setRelationships] = useState<FamilyRelationship[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setRelationships(JSON.parse(stored));
    }
  }, []);

  const saveRelationships = (newRelationships: FamilyRelationship[]) => {
    setRelationships(newRelationships);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newRelationships));
  };

  const createRelationship = (
    family1Id: string,
    family2Id: string,
    relationshipType: string,
    description: string,
    createdBy: string
  ) => {
    const newRelationship: FamilyRelationship = {
      id: crypto.randomUUID(),
      family1Id,
      family2Id,
      relationshipType,
      description,
      status: 'pending',
      createdBy,
      createdAt: new Date().toISOString(),
      approvedBy: [],
    };
    saveRelationships([...relationships, newRelationship]);
    return newRelationship.id;
  };

  const approveRelationship = (relationshipId: string, approverId: string) => {
    const updated = relationships.map(rel => {
      if (rel.id === relationshipId) {
        const approvedBy = [...(rel.approvedBy || []), approverId];
        // Auto-approve if both family leaders have approved
        const status: RelationshipStatus = approvedBy.length >= 2 ? 'approved' : 'pending';
        return {
          ...rel,
          approvedBy,
          status,
          approvedAt: status === 'approved' ? new Date().toISOString() : rel.approvedAt,
        };
      }
      return rel;
    });
    saveRelationships(updated);
  };

  const rejectRelationship = (relationshipId: string, rejectedBy: string) => {
    const updated = relationships.map(rel =>
      rel.id === relationshipId
        ? {
            ...rel,
            status: 'rejected' as RelationshipStatus,
            rejectedBy,
            rejectedAt: new Date().toISOString(),
          }
        : rel
    );
    saveRelationships(updated);
  };

  const deleteRelationship = (relationshipId: string) => {
    const filtered = relationships.filter(r => r.id !== relationshipId);
    saveRelationships(filtered);
  };

  const getRelationshipsForFamily = (familyId: string) => {
    return relationships.filter(
      r => r.family1Id === familyId || r.family2Id === familyId
    );
  };

  const getPendingApprovalsForFamily = (familyId: string, leaderId: string) => {
    return relationships.filter(
      r =>
        r.status === 'pending' &&
        (r.family1Id === familyId || r.family2Id === familyId) &&
        !(r.approvedBy || []).includes(leaderId)
    );
  };

  return {
    relationships,
    createRelationship,
    approveRelationship,
    rejectRelationship,
    deleteRelationship,
    getRelationshipsForFamily,
    getPendingApprovalsForFamily,
  };
}
