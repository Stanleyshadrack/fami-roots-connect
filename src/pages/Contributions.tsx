import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp } from "lucide-react";
import AddContributionDialog from "@/components/AddContributionDialog";
import { usePermissions } from "@/hooks/usePermissions";

const projects = [
  {
    title: "Educational Scholarship Fund",
    goal: 50000,
    current: 38500,
    contributors: 45,
    description: "Supporting family members pursuing higher education"
  },
  {
    title: "Family Community Center",
    goal: 100000,
    current: 72300,
    contributors: 67,
    description: "Building a dedicated space for family gatherings"
  },
  {
    title: "Emergency Relief Fund",
    goal: 25000,
    current: 25000,
    contributors: 52,
    description: "Supporting family members in times of need"
  },
  {
    title: "Heritage Documentation Project",
    goal: 15000,
    current: 8900,
    contributors: 28,
    description: "Preserving our family history and stories"
  }
];

const topContributors = [
  { name: "James Anderson", amount: 5000, rank: 1 },
  { name: "Maria Rodriguez", amount: 4200, rank: 2 },
  { name: "David Chen", amount: 3800, rank: 3 },
  { name: "Sarah Johnson", amount: 3500, rank: 4 },
  { name: "Michael Brown", amount: 3200, rank: 5 }
];

const contributions = [
  { id: 1, name: "James Anderson", project: "Educational Scholarship Fund", amount: 500, date: "2025-01-15" },
  { id: 2, name: "Maria Rodriguez", project: "Emergency Relief Fund", amount: 350, date: "2025-01-12" },
  { id: 3, name: "David Chen", project: "Family Community Center", amount: 800, date: "2025-01-10" },
  { id: 4, name: "Sarah Johnson", project: "Heritage Documentation Project", amount: 200, date: "2025-01-08" }
];

export default function Contributions() {
  const { canAdd } = usePermissions();

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Contributions</h1>
            <p className="text-muted-foreground text-lg">Supporting family projects and welfare initiatives</p>
          </div>
          {canAdd("contributions") && <AddContributionDialog />}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-2xl font-bold text-foreground">Active Projects</h2>

            {projects.map((project, index) => {
              const percentage = (project.current / project.goal) * 100;
              const isComplete = percentage >= 100;

              return (
                <Card key={index} className="border-border/50 overflow-hidden">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-xl">{project.title}</CardTitle>
                        <p className="text-sm text-muted-foreground">{project.description}</p>
                      </div>
                      {isComplete && (
                        <div className="flex items-center px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-medium">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          Funded
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-semibold text-foreground">
                          ${project.current.toLocaleString()} of ${project.goal.toLocaleString()}
                        </span>
                      </div>
                      <Progress value={percentage} className="h-3" />
                      <p className="text-xs text-muted-foreground mt-2">
                        {project.contributors} family members contributing
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {/* ✅ Recent Contributions Table */}
            <Card className="border-border/50 mt-6">
              <CardHeader>
                <CardTitle>Recent Contributions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="border-b bg-muted/30">
                      <tr>
                        <th className="p-2 text-left">Contributor</th>
                        <th className="p-2 text-left">Project</th>
                        <th className="p-2 text-right">Amount</th>
                        <th className="p-2 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contributions.map((c) => (
                        <tr key={c.id} className="border-b hover:bg-muted/20">
                          <td className="p-2">{c.name}</td>
                          <td className="p-2">{c.project}</td>
                          <td className="p-2 text-right text-accent font-medium">
                            ${c.amount.toLocaleString()}
                          </td>
                          <td className="p-2 text-right">{c.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Top Contributors</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {topContributors.map((contributor) => (
                  <div key={contributor.rank} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
                        {contributor.rank}
                      </div>
                      <span className="font-medium text-foreground">{contributor.name}</span>
                    </div>
                    <span className="text-sm font-semibold text-accent">
                      ${contributor.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
