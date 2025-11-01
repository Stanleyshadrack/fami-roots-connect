import { useAuth, UserRole } from "./useAuth";
import { useFamilyLeaders } from "./useFamilyLeaders";

export type Permission = "view_members" | "add_members" | "edit_members" | "delete_members" | 
  "view_events" | "add_events" | "edit_events" | "delete_events" |
  "view_contributions" | "add_contributions" | "edit_contributions" | "delete_contributions" |
  "manage_roles" | "manage_families" | "approve_family_relationships";

const rolePermissions: Record<UserRole, Permission[]> = {
  user: [
    "view_members",
    "view_events",
    "view_contributions",
  ],
  leader: [
    "view_members",
    "add_members",
    "edit_members",
    "view_events",
    "add_events",
    "edit_events",
    "view_contributions",
    "add_contributions",
    "edit_contributions",
    "approve_family_relationships",
  ],
  admin: [
    "view_members",
    "add_members",
    "edit_members",
    "delete_members",
    "view_events",
    "add_events",
    "edit_events",
    "delete_events",
    "view_contributions",
    "add_contributions",
    "edit_contributions",
    "delete_contributions",
    "manage_roles",
    "manage_families",
    "approve_family_relationships",
  ],
};

export function usePermissions() {
  const { user } = useAuth();
  const { isLeaderOfFamily, getFamiliesForLeader } = useFamilyLeaders();

  const hasPermission = (permission: Permission): boolean => {
    if (!user) return false;
    return rolePermissions[user.userRole]?.includes(permission) || false;
  };

  const canManageFamily = (familyId: string): boolean => {
    if (!user) return false;
    if (user.userRole === 'admin') return true;
    return isLeaderOfFamily(user.id, familyId);
  };

  const hasAnyPermission = (permissions: Permission[]): boolean => {
    return permissions.some(hasPermission);
  };

  const hasAllPermissions = (permissions: Permission[]): boolean => {
    return permissions.every(hasPermission);
  };

  const canView = (resource: string): boolean => {
    return hasPermission(`view_${resource}` as Permission);
  };

  const canAdd = (resource: string): boolean => {
    return hasPermission(`add_${resource}` as Permission);
  };

  const canEdit = (resource: string): boolean => {
    return hasPermission(`edit_${resource}` as Permission);
  };

  const canDelete = (resource: string): boolean => {
    return hasPermission(`delete_${resource}` as Permission);
  };

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canView,
    canAdd,
    canEdit,
    canDelete,
    canManageFamily,
    userRole: user?.userRole || "user",
    isAdmin: user?.userRole === "admin",
    isLeader: user?.userRole === "leader" || user?.userRole === "admin",
    managedFamilies: user ? getFamiliesForLeader(user.id) : [],
  };
}
