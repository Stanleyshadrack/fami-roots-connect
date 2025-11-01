import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { useRelationships } from "@/hooks/useRelationships";
import { useFamilyMembers } from "@/hooks/useFamilyMembers";
import { ReactFlow, Node, Edge, Background, Controls, MiniMap } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useMemo } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const CustomNode = ({ data }: { data: any }) => (
  <div className="bg-card border-2 border-primary/20 rounded-lg p-4 shadow-lg min-w-[200px]">
    <div className="flex items-center gap-3">
      <Avatar className="h-12 w-12">
        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
          {data.initials}
        </AvatarFallback>
      </Avatar>
      <div>
        <div className="font-semibold text-foreground">{data.name}</div>
        <Badge variant="secondary" className="text-xs mt-1">{data.role}</Badge>
      </div>
    </div>
  </div>
);

const nodeTypes = {
  custom: CustomNode,
};

export default function Tree() {
  const { relationships } = useRelationships();
  const { members } = useFamilyMembers();

  const { nodes, edges } = useMemo(() => {
    const nodes: Node[] = members.map((member, index) => ({
      id: member.id,
      type: 'custom',
      position: { 
        x: (index % 3) * 300 + 50, 
        y: Math.floor(index / 3) * 200 + 50 
      },
      data: {
        name: member.name,
        initials: member.initials,
        role: member.role,
        generation: member.generation,
      },
    }));

    const edges: Edge[] = relationships.map((rel, index) => ({
      id: `edge-${index}`,
      source: rel.person1Id,
      target: rel.person2Id,
      label: rel.relationshipType,
      type: 'smoothstep',
      animated: true,
      style: { stroke: 'hsl(var(--primary))', strokeWidth: 2 },
      labelStyle: { 
        fill: 'hsl(var(--foreground))', 
        fontWeight: 600,
        fontSize: 12,
      },
      labelBgStyle: { 
        fill: 'hsl(var(--background))', 
        fillOpacity: 0.9,
      },
    }));

    return { nodes, edges };
  }, [relationships, members]);

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Family Tree</h1>
          <p className="text-muted-foreground text-lg">Visualize your family connections across generations</p>
        </div>

        {relationships.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="p-12">
              <div className="flex flex-col items-center justify-center text-center space-y-4">
                <div className="text-4xl">🌳</div>
                <h3 className="text-2xl font-semibold text-foreground">No Relationships Yet</h3>
                <p className="text-muted-foreground max-w-md">
                  Start building your family tree by adding relationships between family members on the Members page.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-border/50 h-[700px]">
            <CardContent className="p-0 h-full">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                fitView
                className="bg-background"
              >
                <Background />
                <Controls />
                <MiniMap 
                  nodeColor="hsl(var(--primary))"
                  maskColor="hsl(var(--muted) / 0.5)"
                />
              </ReactFlow>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
