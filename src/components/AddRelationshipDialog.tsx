import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useRelationships } from "@/hooks/useRelationships";
import { Heart } from "lucide-react";

interface Member {
  id: string;
  name: string;
}

interface AddRelationshipDialogProps {
  members: Member[];
  onAddRelationship: (relationship: {
    person1Id: string;
    person1Name: string;
    person2Id: string;
    person2Name: string;
    relationshipType: string;
  }) => void;
}

const relationshipTypes = [
  "Parent",
  "Child",
  "Sibling",
  "Spouse",
  "Grandparent",
  "Grandchild",
  "Aunt/Uncle",
  "Niece/Nephew",
  "Cousin",
];

export default function AddRelationshipDialog({ members, onAddRelationship }: AddRelationshipDialogProps) {
  const [open, setOpen] = useState(false);
  const [person1Id, setPerson1Id] = useState("");
  const [person2Id, setPerson2Id] = useState("");
  const [relationshipType, setRelationshipType] = useState("");
  const { toast } = useToast();
  const { relationships } = useRelationships();

  const isCircularRelationship = (p1Id: string, p2Id: string, relType: string): boolean => {
    // Check if adding this relationship creates a circular parent-child relationship
    if (relType === "Parent" || relType === "Child") {
      const oppositeType = relType === "Parent" ? "Child" : "Parent";
      
      // Check 1: Direct opposite relationship exists
      // Example: If A is Parent of B, prevent B being Parent of A
      const oppositeExists = relationships.find(rel => {
        return (
          rel.person1Id === p2Id && 
          rel.person2Id === p1Id && 
          rel.relationshipType === oppositeType
        );
      });
      
      if (oppositeExists) {
        return true;
      }

      // Check 2: Same relationship type in reverse
      // Example: If A is Child of B, prevent B being Child of A
      const sameTypeReverse = relationships.find(rel => {
        return (
          rel.person1Id === p2Id && 
          rel.person2Id === p1Id && 
          rel.relationshipType === relType
        );
      });
      
      if (sameTypeReverse) {
        return true;
      }
    }
    
    return false;
  };

  const isDuplicateRelationship = (p1Id: string, p2Id: string, relType: string): boolean => {
    // Check if this exact relationship already exists
    return relationships.some(rel => 
      rel.person1Id === p1Id && 
      rel.person2Id === p2Id && 
      rel.relationshipType === relType
    );
  };

  const haveCommonParent = (p1Id: string, p2Id: string): boolean => {
    // Get all parents of person 1
    const p1Parents = relationships
      .filter(rel => 
        (rel.person2Id === p1Id && rel.relationshipType === "Parent")
      )
      .map(rel => rel.person1Id);

    // Get all parents of person 2
    const p2Parents = relationships
      .filter(rel => 
        (rel.person2Id === p2Id && rel.relationshipType === "Parent")
      )
      .map(rel => rel.person1Id);

    // Check if they have at least one parent in common
    return p1Parents.some(parent => p2Parents.includes(parent));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!person1Id || !person2Id || !relationshipType) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    if (person1Id === person2Id) {
      toast({
        title: "Error",
        description: "Please select two different people",
        variant: "destructive",
      });
      return;
    }

    if (isDuplicateRelationship(person1Id, person2Id, relationshipType)) {
      toast({
        title: "Error",
        description: "This relationship already exists",
        variant: "destructive",
      });
      return;
    }

    if (isCircularRelationship(person1Id, person2Id, relationshipType)) {
      toast({
        title: "Error",
        description: "This relationship would create a circular parent-child connection. Two members cannot be children to each other.",
        variant: "destructive",
      });
      return;
    }

    // Validate that siblings share at least one parent
    if (relationshipType === "Sibling") {
      if (!haveCommonParent(person1Id, person2Id)) {
        toast({
          title: "Error",
          description: "Siblings must share at least one common parent. Please add parent relationships first.",
          variant: "destructive",
        });
        return;
      }
    }

    const person1 = members.find(m => m.id === person1Id);
    const person2 = members.find(m => m.id === person2Id);

    if (!person1 || !person2) return;

    onAddRelationship({
      person1Id,
      person1Name: person1.name,
      person2Id,
      person2Name: person2.name,
      relationshipType,
    });

    toast({
      title: "Success",
      description: "Relationship added successfully",
    });

    setPerson1Id("");
    setPerson2Id("");
    setRelationshipType("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Heart className="mr-2 h-4 w-4" />
          Add Relationship
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Family Relationship</DialogTitle>
          <DialogDescription>
            Link two family members together by defining their relationship
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="person1">First Person</Label>
            <Select value={person1Id} onValueChange={setPerson1Id}>
              <SelectTrigger id="person1">
                <SelectValue placeholder="Select first person" />
              </SelectTrigger>
              <SelectContent>
                {members.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="relationship">Relationship Type</Label>
            <Select value={relationshipType} onValueChange={setRelationshipType}>
              <SelectTrigger id="relationship">
                <SelectValue placeholder="Select relationship" />
              </SelectTrigger>
              <SelectContent>
                {relationshipTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="person2">Second Person</Label>
            <Select value={person2Id} onValueChange={setPerson2Id}>
              <SelectTrigger id="person2">
                <SelectValue placeholder="Select second person" />
              </SelectTrigger>
              <SelectContent>
                {members.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Relationship</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
