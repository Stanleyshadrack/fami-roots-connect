import Layout from "@/components/Layout";
import RoleManagement from "@/components/RoleManagement";
import FamilyLeaderManagement from "@/components/FamilyLeaderManagement";

export default function Settings() {
  return (
    <Layout>
      <div className="container mx-auto py-8 px-4 space-y-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Settings</h1>
          <p className="text-muted-foreground">
            Manage application settings and user roles
          </p>
        </div>
        
        <RoleManagement />
        <FamilyLeaderManagement />
      </div>
    </Layout>
  );
}
