import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, Trash2, Eye } from "lucide-react";
import AddMemberDialog from "@/components/AddMemberDialog";
import AddRelationshipDialog from "@/components/AddRelationshipDialog";
import { useRelationships } from "@/hooks/useRelationships";
import { useFamilyMembers } from "@/hooks/useFamilyMembers";
import { useFamilies } from "@/hooks/useFamilies";
import { usePermissions } from "@/hooks/usePermissions";
import { Separator } from "@/components/ui/separator";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Members() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedFamilyParam = searchParams.get("family");
  const [selectedFamily, setSelectedFamily] = useState<string>(selectedFamilyParam || "1");
  
  const { relationships, addRelationship, deleteRelationship, getRelationshipsForPerson } = useRelationships();
  const { members, getMembersForFamily } = useFamilyMembers();
  const { families } = useFamilies();
  const { canAdd, canDelete, canManageFamily } = usePermissions();
  const navigate = useNavigate();

  useEffect(() => {
    if (selectedFamilyParam) {
      setSelectedFamily(selectedFamilyParam);
    }
  }, [selectedFamilyParam]);

  const handleFamilyChange = (familyId: string) => {
    setSelectedFamily(familyId);
    setSearchParams({ family: familyId });
  };

  const currentFamily = families.find(f => f.id === selectedFamily);
  const familyMembers = getMembersForFamily(selectedFamily);
  const canManage = canManageFamily(selectedFamily);

  const membersList = familyMembers.map(m => ({
    id: m.id,
    name: m.name,
  }));

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              {currentFamily?.name || "Family"} Members
            </h1>
            <p className="text-muted-foreground text-lg">View and manage family members</p>
          </div>
          <div className="flex gap-3 items-center">
            <Select value={selectedFamily} onValueChange={handleFamilyChange}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select family" />
              </SelectTrigger>
              <SelectContent>
                {families.map(family => (
                  <SelectItem key={family.id} value={family.id}>
                    {family.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {canManage && canAdd("members") && (
              <>
                <AddRelationshipDialog members={membersList} onAddRelationship={addRelationship} />
                <AddMemberDialog familyId={selectedFamily} />
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {familyMembers.map((member) => {
            const memberRelationships = getRelationshipsForPerson(member.id);
            
            return (
              <Card key={member.id} className="border-border/50 hover:border-primary/50 transition-colors group">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-16 w-16 cursor-pointer group-hover:scale-105 transition-transform" onClick={() => navigate(`/members/${member.id}`)}>
                      <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                        {member.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xl font-semibold text-foreground mb-1">{member.name}</h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/members/${member.id}`)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex gap-2 mb-3 flex-wrap">
                        <Badge variant="secondary">{member.role}</Badge>
                        <Badge variant="outline">Gen {member.generation}</Badge>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="h-4 w-4 flex-shrink-0" />
                          <span className="truncate">{member.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="h-4 w-4 flex-shrink-0" />
                          <span>{member.phone}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {memberRelationships.length > 0 && (
                    <>
                      <Separator className="my-4" />
                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-foreground">Relationships</h4>
                        <div className="space-y-2">
                          {memberRelationships.map((rel) => {
                            const isFirstPerson = rel.person1Id === member.id;
                            const relatedPersonName = isFirstPerson ? rel.person2Name : rel.person1Name;
                            
                            return (
                              <div key={rel.id} className="flex items-center justify-between text-sm bg-muted/50 p-2 rounded">
                                 <span className="text-muted-foreground">
                                  {rel.relationshipType} of <span className="font-medium text-foreground">{relatedPersonName}</span>
                                </span>
                                {canDelete("members") && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => deleteRelationship(rel.id)}
                                    className="h-6 w-6 p-0"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
