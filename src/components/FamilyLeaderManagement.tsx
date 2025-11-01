import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useFamilies } from "@/hooks/useFamilies";
import { useFamilyLeaders } from "@/hooks/useFamilyLeaders";
import { useAuth } from "@/hooks/useAuth";
import { Plus, Trash2, Users, Shield } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function FamilyLeaderManagement() {
  const { user } = useAuth();
  const { families } = useFamilies();
  const { leaders, assignLeader, removeLeader, getLeadersForFamily } = useFamilyLeaders();
  const [selectedFamily, setSelectedFamily] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [leaderToRemove, setLeaderToRemove] = useState<{ userId: string; familyId: string } | null>(null);

  if (!user || user.userRole !== "admin") return null;

  const storedUsers = JSON.parse(localStorage.getItem("famlink_users") || "[]");

  const handleAssignLeader = () => {
    if (!selectedFamily || !selectedUser) {
      toast.error("Please select both a family and a user");
      return;
    }

    assignLeader(selectedUser, selectedFamily, user.id);
    toast.success("Family leader assigned successfully");
    setSelectedUser("");
  };

  const handleRemoveLeader = (userId: string, familyId: string) => {
    removeLeader(userId, familyId);
    toast.success("Family leader removed");
    setLeaderToRemove(null);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle>Family Leader Management</CardTitle>
          </div>
          <CardDescription>
            Assign leaders to families. Leaders can manage their own families and approve family relationships.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Assign New Leader */}
          <div className="space-y-4 p-4 border border-border rounded-lg bg-muted/30">
            <h3 className="font-semibold flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Assign New Leader
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select value={selectedFamily} onValueChange={setSelectedFamily}>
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
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger>
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent>
                  {storedUsers
                    .filter((u: any) => u.userRole === "leader" || u.userRole === "admin")
                    .map((u: any) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.firstName} {u.lastName}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Button onClick={handleAssignLeader}>
                <Plus className="h-4 w-4 mr-2" />
                Assign
              </Button>
            </div>
          </div>

          {/* Current Leaders by Family */}
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Users className="h-4 w-4" />
              Current Leaders
            </h3>
            {families.map(family => {
              const familyLeaders = getLeadersForFamily(family.id);
              return (
                <Card key={family.id} className="border-border/50">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold">{family.name}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {familyLeaders.length} {familyLeaders.length === 1 ? "leader" : "leaders"}
                        </p>
                      </div>
                    </div>
                    {familyLeaders.length > 0 ? (
                      <div className="space-y-2">
                        {familyLeaders.map(leader => {
                          const leaderUser = storedUsers.find((u: any) => u.id === leader.userId);
                          return (
                            <div
                              key={leader.id}
                              className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                  <Shield className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                  <p className="font-medium">
                                    {leaderUser?.firstName} {leaderUser?.lastName}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {leaderUser?.email}
                                  </p>
                                </div>
                                <Badge variant="secondary">{leaderUser?.userRole}</Badge>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setLeaderToRemove({ userId: leader.userId, familyId: family.id })
                                }
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No leaders assigned</p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={!!leaderToRemove} onOpenChange={() => setLeaderToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Family Leader</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this leader? They will no longer be able to manage this
              family or approve family relationships.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                leaderToRemove && handleRemoveLeader(leaderToRemove.userId, leaderToRemove.familyId)
              }
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
