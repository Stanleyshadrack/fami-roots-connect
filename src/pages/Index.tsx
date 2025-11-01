import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, TreePine, Share2 } from "lucide-react";
import { TreePine as TreeLogo } from "lucide-react";
import heroTree from "@/assets/hero-tree.jpg";

const Index = () => {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (user && !isLoading) {
      navigate("/dashboard");
    }
  }, [user, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <TreeLogo className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                FamLink
              </span>
            </div>
            <Button onClick={() => navigate("/auth")} variant="outline">
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-in fade-in slide-in-from-left duration-700">
              <h1 className="text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                Connect Your Family,{" "}
                <span className="text-primary">Preserve Your Legacy</span>
              </h1>
              <p className="text-lg text-muted-foreground">
                FamLink helps you build and visualize your family tree with an intuitive
                interface. Discover connections, preserve memories, and share your
                heritage.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" onClick={() => navigate("/auth")} className="text-base px-8">
                  Get Started
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate("/auth")} className="text-base px-8">
                  View Demo Tree
                </Button>
              </div>
            </div>
            <div className="animate-in fade-in slide-in-from-right duration-700">
              <div className="rounded-2xl overflow-hidden shadow-elegant">
                <img 
                  src={heroTree} 
                  alt="Family tree visualization" 
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-in fade-in duration-700">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Why Choose FamLink?
            </h2>
            <p className="text-lg text-muted-foreground">
              Powerful tools to help you document and explore your <span className="text-primary">family history</span>
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-border/50 hover:shadow-medium transition-all animate-in fade-in duration-700 delay-100">
              <CardContent className="p-8 text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary">
                  <Users className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">Manage Members</h3>
                <p className="text-muted-foreground">
                  Add family members with detailed profiles including photos, dates, and biographical information.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/50 hover:shadow-medium transition-all animate-in fade-in duration-700 delay-200">
              <CardContent className="p-8 text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 text-accent">
                  <TreePine className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">Visual Tree</h3>
                <p className="text-muted-foreground">
                  Interactive family tree that automatically updates based on relationships you define.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/50 hover:shadow-medium transition-all animate-in fade-in duration-700 delay-300">
              <CardContent className="p-8 text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary">
                  <Share2 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">Share Heritage</h3>
                <p className="text-muted-foreground">
                  Connect with relatives and preserve your family's unique story for future generations.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-accent">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 animate-in fade-in duration-700">
          <h2 className="text-3xl lg:text-4xl font-bold text-primary-foreground">
            Start Building Your Family Tree Today
          </h2>
          <p className="text-lg text-primary-foreground/90">
            Join thousands of families preserving their heritage with FamLink
          </p>
          <Button 
            size="lg" 
            onClick={() => navigate("/auth")}
            className="bg-background text-foreground hover:bg-background/90 text-base px-8"
          >
            Create Free Account
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-muted-foreground">
            © 2025 FamLink. Connecting families, preserving legacies.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
