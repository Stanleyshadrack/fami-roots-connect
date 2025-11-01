import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Settings, Link as LinkIcon, CheckCircle, XCircle, Clock } from "lucide-react";
import AddFamilyDialog from "@/components/AddFamilyDialog";
import { useFamilies } from "@/hooks/useFamilies";
import { useFamilyLeaders } from "@/hooks/useFamilyLeaders";
import { useFamilyRelationships } from "@/hooks/useFamilyRelationships";
import { usePermissions } from "@/hooks/usePermissions";
import { useAuth } from "@/hooks/useAuth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export default function Families() {
  const { user } = useAuth();
  const { families, addFamily } = useFamilies();
  const { getLeadersForFamily, assignLeader, removeLeader } = useFamilyLeaders();
  const {
    relationships,
    createRelationship,
    approveRelationship,
    rejectRelationship,
    getRelationshipsForFamily,
    getPendingApprovalsForFamily,
  } = useFamilyRelationships();
  const { isAdmin, canManageFamily, managedFamilies } = usePermissions();
  const navigate = useNavigate();

  const [relationshipDialogOpen, setRelationshipDialogOpen] = useState(false);
  const [selectedFamily1, setSelectedFamily1] = useState("");
  const [selectedFamily2, setSelectedFamily2] = useState("");
  const [relationshipType, setRelationshipType] = useState("");
  const [relationshipDescription, setRelationshipDescription] = useState("");

  const storedUsers = JSON.parse(localStorage.getItem("famlink_users") || "[]");

  const handleCreateRelationship = () => {
    if (!user || !selectedFamily1 || !selectedFamily2 || !relationshipType) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (selectedFamily1 === selectedFamily2) {
      toast.error("Cannot create relationship between the same family");
      return;
    }

    createRelationship(
      selectedFamily1,
      selectedFamily2,
      relationshipType,
      relationshipDescription,
      user.id
    );

    toast.success("Family relationship created and pending approval");
    setRelationshipDialogOpen(false);
    setSelectedFamily1("");
    setSelectedFamily2("");
    setRelationshipType("");
    setRelationshipDescription("");
  };

  const handleApproveRelationship = (relationshipId: string) => {
    if (!user) return;
    approveRelationship(relationshipId, user.id);
    toast.success("Relationship approved");
  };

  const handleRejectRelationship = (relationshipId: string) => {
    if (!user) return;
    rejectRelationship(relationshipId, user.id);
    toast.error("Relationship rejected");
  };

  const canCreateRelationship = (family1Id: string, family2Id: string): boolean => {
    if (!user) return false;
    return canManageFamily(family1Id) || canManageFamily(family2Id);
  };

  const pendingApprovals = user
    ? managedFamilies.flatMap(familyId =>
        getPendingApprovalsForFamily(familyId, user.id)
      )
    : [];

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Families</h1>
            <p className="text-muted-foreground text-lg">
              Manage families and their relationships
            </p>
          </div>
          <div className="flex gap-3">
            {(isAdmin || managedFamilies.length > 0) && (
              <Button onClick={() => setRelationshipDialogOpen(true)}>
                <LinkIcon className="h-4 w-4 mr-2" />
                Create Relationship
              </Button>
            )}
            {isAdmin && <AddFamilyDialog onAddFamily={addFamily} />}
          </div>
        </div>

        <Tabs defaultValue="all" className="w-full">
          <TabsList>
            <TabsTrigger value="all">All Families</TabsTrigger>
            <TabsTrigger value="relationships">Family Relationships</TabsTrigger>
            {pendingApprovals.length > 0 && (
              <TabsTrigger value="approvals">
                Pending Approvals
                <Badge variant="destructive" className="ml-2">
                  {pendingApprovals.length}
                </Badge>
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="all" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {families.map(family => {
                const leaders = getLeadersForFamily(family.id);
                const familyRelationships = getRelationshipsForFamily(family.id);
                const canManage = canManageFamily(family.id);

                return (
                  <Card
                    key={family.id}
                    className="border-border/50 hover:border-primary/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/members?family=${family.id}`)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="flex items-center gap-2">
                            {family.name}
                            {canManage && (
                              <Badge variant="secondary">
                                {isAdmin ? "Admin" : "Leader"}
                              </Badge>
                            )}
                          </CardTitle>
                          <CardDescription className="mt-2">
                            {family.description || "No description"}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>
                          {leaders.length} {leaders.length === 1 ? "Leader" : "Leaders"}
                        </span>
                      </div>
                      {familyRelationships.length > 0 && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <LinkIcon className="h-4 w-4" />
                          <span>
                            {familyRelationships.length} Relationship
                            {familyRelationships.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="relationships" className="space-y-6 mt-6">
            {relationships.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  No family relationships yet
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {relationships.map(rel => {
                  const family1 = families.find(f => f.id === rel.family1Id);
                  const family2 = families.find(f => f.id === rel.family2Id);
                  const canApprove =
                    user &&
                    rel.status === "pending" &&
                    (canManageFamily(rel.family1Id) || canManageFamily(rel.family2Id)) &&
                    !(rel.approvedBy || []).includes(user.id);

                  return (
                    <Card key={rel.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold">
                                {family1?.name} ↔ {family2?.name}
                              </h3>
                              {rel.status === "approved" && (
                                <Badge variant="default" className="gap-1">
                                  <CheckCircle className="h-3 w-3" />
                                  Approved
                                </Badge>
                              )}
                              {rel.status === "pending" && (
                                <Badge variant="secondary" className="gap-1">
                                  <Clock className="h-3 w-3" />
                                  Pending
                                </Badge>
                              )}
                              {rel.status === "rejected" && (
                                <Badge variant="destructive" className="gap-1">
                                  <XCircle className="h-3 w-3" />
                                  Rejected
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              <strong>Type:</strong> {rel.relationshipType}
                            </p>
                            {rel.description && (
                              <p className="text-sm text-muted-foreground">
                                {rel.description}
                              </p>
                            )}
                            {rel.status === "pending" && (
                              <p className="text-sm text-muted-foreground mt-2">
                                Approvals: {(rel.approvedBy || []).length} / 2
                              </p>
                            )}
                          </div>
                          {canApprove && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleApproveRelationship(rel.id)}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleRejectRelationship(rel.id)}
                              >
                                Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {pendingApprovals.length > 0 && (
            <TabsContent value="approvals" className="space-y-6 mt-6">
              <div className="space-y-4">
                {pendingApprovals.map(rel => {
                  const family1 = families.find(f => f.id === rel.family1Id);
                  const family2 = families.find(f => f.id === rel.family2Id);

                  return (
                    <Card key={rel.id} className="border-primary/50">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-semibold mb-2">
                              {family1?.name} ↔ {family2?.name}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              <strong>Type:</strong> {rel.relationshipType}
                            </p>
                            {rel.description && (
                              <p className="text-sm text-muted-foreground">
                                {rel.description}
                              </p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleApproveRelationship(rel.id)}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleRejectRelationship(rel.id)}
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          )}
        </Tabs>

        <Dialog open={relationshipDialogOpen} onOpenChange={setRelationshipDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create Family Relationship</DialogTitle>
              <DialogDescription>
                Create a relationship between two families. Both families' leaders must approve.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>First Family</Label>
                <Select value={selectedFamily1} onValueChange={setSelectedFamily1}>
                  <SelectTrigger>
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
              </div>
              <div className="space-y-2">
                <Label>Second Family</Label>
                <Select value={selectedFamily2} onValueChange={setSelectedFamily2}>
                  <SelectTrigger>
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
              </div>
              <div className="space-y-2">
                <Label>Relationship Type</Label>
                <Input
                  value={relationshipType}
                  onChange={e => setRelationshipType(e.target.value)}
                  placeholder="e.g., Intermarriage, Alliance, Partnership"
                />
              </div>
              <div className="space-y-2">
                <Label>Description (Optional)</Label>
                <Textarea
                  value={relationshipDescription}
                  onChange={e => setRelationshipDescription(e.target.value)}
                  placeholder="Additional details about the relationship"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => setRelationshipDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleCreateRelationship}>Create</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
