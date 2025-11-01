import { useState, useEffect } from "react";
import { useAuth, UserRole } from "@/hooks/useAuth";
import { usePermissions } from "@/hooks/usePermissions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Shield, ShieldCheck, User, UserPlus, Copy, Check } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface StoredUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userRole: UserRole;
}

export default function RoleManagement() {
  const { user, updateUserRole } = useAuth();
  const { isAdmin } = usePermissions();
  const [users, setUsers] = useState<StoredUser[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    email: "",
    firstName: "",
    lastName: "",
    password: "",
    role: "user" as UserRole,
  });
  const [createdCredentials, setCreatedCredentials] = useState<{
    email: string;
    password: string;
    role: UserRole;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const storedUsers = JSON.parse(localStorage.getItem("famlink_users") || "[]");
    setUsers(storedUsers);
  }, []);

  if (!isAdmin) {
    return (
      <Alert>
        <AlertDescription>
          You don't have permission to manage user roles. Only administrators can access this feature.
        </AlertDescription>
      </Alert>
    );
  }

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    updateUserRole(userId, newRole);
    const updatedUsers = users.map(u => 
      u.id === userId ? { ...u, userRole: newRole } : u
    );
    setUsers(updatedUsers);
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case "admin":
        return <ShieldCheck className="h-4 w-4" />;
      case "leader":
        return <Shield className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
      case "admin":
        return "default";
      case "leader":
        return "secondary";
      default:
        return "outline";
    }
  };

  const handleCreateUser = () => {
    if (!newUser.email || !newUser.firstName || !newUser.lastName || !newUser.password) {
      toast.error("Please fill in all fields");
      return;
    }

    const storedUsers = JSON.parse(localStorage.getItem("famlink_users") || "[]");
    
    if (storedUsers.some((u: StoredUser) => u.email === newUser.email)) {
      toast.error("Email already exists");
      return;
    }

    const createdUser: StoredUser = {
      id: Date.now().toString(),
      email: newUser.email,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      userRole: newUser.role,
    };

    storedUsers.push(createdUser);
    localStorage.setItem("famlink_users", JSON.stringify(storedUsers));
    setUsers(storedUsers);

    setCreatedCredentials({
      email: newUser.email,
      password: newUser.password,
      role: newUser.role,
    });

    setNewUser({
      email: "",
      firstName: "",
      lastName: "",
      password: "",
      role: "user",
    });

    toast.success("User created successfully!");
  };

  const copyCredentials = () => {
    if (!createdCredentials) return;
    
    const text = `Login Credentials for FamLink:\n\nEmail: ${createdCredentials.email}\nPassword: ${createdCredentials.password}\nRole: ${createdCredentials.role}\n\nPlease login at: ${window.location.origin}/auth`;
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Credentials copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setCreatedCredentials(null);
    setCopied(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>User Role Management</CardTitle>
            <CardDescription>
              Manage user permissions and access levels
            </CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setCreatedCredentials(null)}>
                <UserPlus className="mr-2 h-4 w-4" />
                Add New User
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>
                  {createdCredentials ? "User Created Successfully" : "Create New User"}
                </DialogTitle>
                <DialogDescription>
                  {createdCredentials 
                    ? "Share these login credentials with the new user"
                    : "Add a new user with specific role and credentials"
                  }
                </DialogDescription>
              </DialogHeader>
              
              {createdCredentials ? (
                <div className="space-y-4">
                  <Alert>
                    <AlertDescription>
                      <strong>Important:</strong> Save these credentials now. You won't be able to see the password again.
                    </AlertDescription>
                  </Alert>
                  
                  <div className="space-y-3 rounded-lg border p-4 bg-muted/50">
                    <div>
                      <Label className="text-xs text-muted-foreground">Email</Label>
                      <p className="font-mono text-sm">{createdCredentials.email}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Password</Label>
                      <p className="font-mono text-sm">{createdCredentials.password}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Role</Label>
                      <Badge variant={getRoleBadgeVariant(createdCredentials.role)}>
                        {createdCredentials.role}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={copyCredentials} className="flex-1">
                      {copied ? (
                        <>
                          <Check className="mr-2 h-4 w-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="mr-2 h-4 w-4" />
                          Copy Credentials
                        </>
                      )}
                    </Button>
                    <Button onClick={closeDialog} variant="outline">
                      Done
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={newUser.firstName}
                        onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
                        placeholder="John"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={newUser.lastName}
                        onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
                        placeholder="Doe"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="john@example.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="text"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      placeholder="Minimum 6 characters"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select
                      value={newUser.role}
                      onValueChange={(value) => setNewUser({ ...newUser, role: value as UserRole })}
                    >
                      <SelectTrigger id="role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="leader">Leader</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Alert>
                    <AlertDescription className="text-xs">
                      You'll need to manually share the login credentials with the new user via your preferred communication method.
                    </AlertDescription>
                  </Alert>

                  <div className="flex gap-2 pt-2">
                    <Button onClick={handleCreateUser} className="flex-1">
                      Create User
                    </Button>
                    <Button onClick={() => setIsDialogOpen(false)} variant="outline">
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Alert className="mb-6">
          <AlertDescription>
            <strong>Note:</strong> This is using localStorage for demonstration. In production, role management should use a backend with proper security.
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          {users.map((u) => (
            <div key={u.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  {getRoleIcon(u.userRole)}
                </div>
                <div>
                  <div className="font-medium">
                    {u.firstName} {u.lastName}
                    {u.id === user?.id && (
                      <Badge variant="outline" className="ml-2">You</Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">{u.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={getRoleBadgeVariant(u.userRole)}>
                  {u.userRole}
                </Badge>
                <Select
                  value={u.userRole}
                  onValueChange={(value) => handleRoleChange(u.id, value as UserRole)}
                  disabled={u.id === user?.id}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="leader">Leader</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-2 text-sm text-muted-foreground">
          <p><strong>User:</strong> Can view members, events, and contributions</p>
          <p><strong>Leader:</strong> Can add and edit members, events, and contributions</p>
          <p><strong>Admin:</strong> Full access including delete operations and role management</p>
        </div>
      </CardContent>
    </Card>
  );
}
