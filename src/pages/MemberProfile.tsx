import { useParams, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useFamilyMembers } from "@/hooks/useFamilyMembers";
import { useRelationships } from "@/hooks/useRelationships";
import { useContributions } from "@/hooks/useContributions";
import { ArrowLeft, Mail, Phone, Users, Heart, Calendar, DollarSign } from "lucide-react";

export default function MemberProfile() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const { members } = useFamilyMembers();
  const { relationships, getRelationshipsForPerson } = useRelationships();
  const { getContributionsForMember, getMemberTotalContributions } = useContributions();

  const member = members.find(m => m.id === memberId);
  
  if (!member) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <h2 className="text-2xl font-bold text-foreground">Member Not Found</h2>
          <Button onClick={() => navigate("/members")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Members
          </Button>
        </div>
      </Layout>
    );
  }

  const memberRelationships = getRelationshipsForPerson(member.id);
  const memberContributions = getContributionsForMember(member.id);
  const totalContributions = getMemberTotalContributions(member.id);
  
  // Group relationships by type
  const parents = memberRelationships.filter(rel => 
    rel.relationshipType === "Parent" && rel.person2Id === member.id
  );
  const children = memberRelationships.filter(rel => 
    rel.relationshipType === "Parent" && rel.person1Id === member.id
  );
  const siblings = memberRelationships.filter(rel => 
    rel.relationshipType === "Sibling"
  );
  const spouse = memberRelationships.find(rel => 
    rel.relationshipType === "Spouse"
  );

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate("/members")}
            className="hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <Card className="lg:col-span-1 border-border/50 hover:border-primary/50 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <Avatar className="h-32 w-32 border-4 border-primary/20">
                  <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary text-4xl font-bold">
                    {member.initials}
                  </AvatarFallback>
                </Avatar>
                
                <div className="space-y-2 w-full">
                  <h1 className="text-3xl font-bold text-foreground">{member.name}</h1>
                  <div className="flex gap-2 justify-center flex-wrap">
                    <Badge variant="secondary" className="text-sm">{member.role}</Badge>
                    <Badge variant="outline" className="text-sm">Generation {member.generation}</Badge>
                  </div>
                </div>

                <Separator />

                <div className="w-full space-y-3 text-left">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="h-4 w-4 flex-shrink-0" />
                    <span className="text-sm truncate">{member.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="h-4 w-4 flex-shrink-0" />
                    <span className="text-sm">{member.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Users className="h-4 w-4 flex-shrink-0" />
                    <span className="text-sm">{memberRelationships.length} Relationships</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Family Relationships */}
          <Card className="lg:col-span-2 border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                Family Relationships
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {spouse && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Spouse</h3>
                  <div className="flex items-center gap-3 p-3 bg-primary/5 rounded-lg border border-primary/20">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {spouse.person1Id === member.id 
                          ? members.find(m => m.id === spouse.person2Id)?.initials 
                          : members.find(m => m.id === spouse.person1Id)?.initials
                        }
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-foreground">
                      {spouse.person1Id === member.id ? spouse.person2Name : spouse.person1Name}
                    </span>
                  </div>
                </div>
              )}

              {parents.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Parents</h3>
                  <div className="grid gap-2">
                    {parents.map((rel) => (
                      <div key={rel.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {members.find(m => m.id === rel.person1Id)?.initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground">{rel.person1Name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {siblings.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Siblings</h3>
                  <div className="grid gap-2">
                    {siblings.map((rel) => {
                      const siblingId = rel.person1Id === member.id ? rel.person2Id : rel.person1Id;
                      const siblingName = rel.person1Id === member.id ? rel.person2Name : rel.person1Name;
                      return (
                        <div key={rel.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {members.find(m => m.id === siblingId)?.initials}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-foreground">{siblingName}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {children.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Children</h3>
                  <div className="grid gap-2">
                    {children.map((rel) => (
                      <div key={rel.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {members.find(m => m.id === rel.person2Id)?.initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground">{rel.person2Name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {memberRelationships.length === 0 && (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No relationships recorded yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Stats Card */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Family Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold text-primary">{parents.length}</div>
                  <div className="text-sm text-muted-foreground">Parents</div>
                </div>
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold text-primary">{siblings.length}</div>
                  <div className="text-sm text-muted-foreground">Siblings</div>
                </div>
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold text-primary">{children.length}</div>
                  <div className="text-sm text-muted-foreground">Children</div>
                </div>
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold text-primary">{spouse ? 1 : 0}</div>
                  <div className="text-sm text-muted-foreground">Spouse</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contributions Summary */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-primary" />
                Contribution Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <div>
                  <div className="text-4xl font-bold text-primary">
                    ${totalContributions.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">Total Contributions</div>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-semibold text-foreground">
                      {memberContributions.length}
                    </div>
                    <div className="text-xs text-muted-foreground">Contributions</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold text-foreground">
                      ${memberContributions.length > 0 ? Math.round(totalContributions / memberContributions.length).toLocaleString() : 0}
                    </div>
                    <div className="text-xs text-muted-foreground">Average</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Contribution History */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Contribution History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {memberContributions.length > 0 ? (
              <div className="space-y-4">
                {memberContributions.map((contribution) => (
                  <div
                    key={contribution.id}
                    className="flex items-start justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground">{contribution.projectName}</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {new Date(contribution.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      {contribution.message && (
                        <p className="text-sm text-muted-foreground mt-2 italic">
                          "{contribution.message}"
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-accent">
                        ${contribution.amount.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No contributions recorded yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
