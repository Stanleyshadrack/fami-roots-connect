import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";
import { useFamilyMembers, FamilyMember } from "@/hooks/useFamilyMembers";
import { useRelationships } from "@/hooks/useRelationships";
import { z } from "zod";

const memberSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(50, "First name must be less than 50 characters"),
  lastName: z.string().trim().min(1, "Last name is required").max(50, "Last name must be less than 50 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().min(1, "Phone number is required").max(20, "Phone must be less than 20 characters"),
  role: z.string().min(1, "Role is required"),
  generation: z.string().min(1, "Generation is required"),
  parent1Id: z.string(),
  parent2Id: z.string(),
});

export default function AddMemberDialog({ familyId }: { familyId?: string }) {
  const { members, addMember } = useFamilyMembers();
  const { addRelationship } = useRelationships();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "",
    generation: "",
    parent1Id: "none",
    parent2Id: "none",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form data
    const validation = memberSchema.safeParse(formData);
    if (!validation.success) {
      const firstError = validation.error.errors[0];
      toast({
        title: "Validation Error",
        description: firstError.message,
        variant: "destructive",
      });
      return;
    }
    
    const hasParent1 = formData.parent1Id && formData.parent1Id !== "none";
    const hasParent2 = formData.parent2Id && formData.parent2Id !== "none";
    
    if (hasParent1 && hasParent2 && formData.parent1Id === formData.parent2Id) {
      toast({
        title: "Error",
        description: "Please select two different parents",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);

    const initials = `${formData.firstName[0]}${formData.lastName[0]}`.toUpperCase();
    const fullName = `${formData.firstName} ${formData.lastName}`;
    
    // Add the member and get the new member ID
    const newMemberId = addMember({
      familyId: familyId || '1', // Default to family 1 if not specified
      name: fullName,
      role: formData.role,
      generation: parseInt(formData.generation),
      email: formData.email,
      phone: formData.phone,
      initials,
    });

    // Create parent relationships if parents were selected
    setTimeout(() => {
      if (hasParent1) {
        const parent1 = members.find(m => m.id === formData.parent1Id);
        if (parent1) {
          addRelationship({
            person1Id: formData.parent1Id,
            person1Name: parent1.name,
            person2Id: newMemberId,
            person2Name: fullName,
            relationshipType: "Parent",
          });
        }
      }
      
      if (hasParent2) {
        const parent2 = members.find(m => m.id === formData.parent2Id);
        if (parent2) {
          addRelationship({
            person1Id: formData.parent2Id,
            person1Name: parent2.name,
            person2Id: newMemberId,
            person2Name: fullName,
            relationshipType: "Parent",
          });
        }
      }

      toast({
        title: "Member added successfully!",
        description: `${fullName} has been added to your family.`,
      });
      setIsLoading(false);
      setOpen(false);
      setFormData({ firstName: "", lastName: "", email: "", phone: "", role: "", generation: "", parent1Id: "none", parent2Id: "none" });
    }, 100);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-medium">
          <Plus className="h-4 w-4 mr-2" />
          Add Member
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Family Member</DialogTitle>
          <DialogDescription>
            Add a new member to your family network.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                placeholder="John"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                placeholder="Doe"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="john.doe@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+1 234 567 890"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
                required
              >
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="chairperson">Chairperson</SelectItem>
                  <SelectItem value="treasurer">Treasurer</SelectItem>
                  <SelectItem value="secretary">Secretary</SelectItem>
                  <SelectItem value="member">Member</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="generation">Generation</Label>
              <Select
                value={formData.generation}
                onValueChange={(value) => setFormData({ ...formData, generation: value })}
                required
              >
                <SelectTrigger id="generation">
                  <SelectValue placeholder="Select generation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Generation 1</SelectItem>
                  <SelectItem value="2">Generation 2</SelectItem>
                  <SelectItem value="3">Generation 3</SelectItem>
                  <SelectItem value="4">Generation 4</SelectItem>
                  <SelectItem value="5">Generation 5</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="parent1">Parent 1 (Optional)</Label>
            <Select
              value={formData.parent1Id}
              onValueChange={(value) => setFormData({ ...formData, parent1Id: value })}
            >
              <SelectTrigger id="parent1">
                <SelectValue placeholder="Select parent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {members.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="parent2">Parent 2 (Optional)</Label>
            <Select
              value={formData.parent2Id}
              onValueChange={(value) => setFormData({ ...formData, parent2Id: value })}
            >
              <SelectTrigger id="parent2">
                <SelectValue placeholder="Select parent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {members.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Adding..." : "Add Member"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
