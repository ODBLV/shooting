import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Target, Trophy, Users, BarChart3, ChevronRight, Crosshair, Shield } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-md bg-primary flex items-center justify-center">
              <Crosshair className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg">RangeScore</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/register">
              <Button variant="outline" data-testid="button-register-nav">Register</Button>
            </Link>
            <Link to="/login">
              <Button data-testid="button-login-nav">Sign In</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/10" />
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-32 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-md bg-primary/10 px-3 py-1.5 mb-6">
              <Target className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-medium text-primary">Tournament Management</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
              Precision Scoring for
              <span className="text-primary block">Shooting Tournaments</span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Manage tournaments, track scores, and view real-time leaderboards for target shooting and clay pigeon competitions. Built for clubs and ranges.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-8">
              <Link to="/login">
                <Button size="lg" data-testid="button-get-started">
                  Get Started
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" data-testid="button-view-tournaments">
                  View Tournaments
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold">Everything You Need</h2>
            <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
              Comprehensive tournament management for shooting sports, from registration to final rankings.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FeatureCard
              icon={<Trophy className="w-5 h-5" />}
              title="Tournament Management"
              description="Create and manage target shooting and clay pigeon tournaments with flexible configurations."
            />
            <FeatureCard
              icon={<Target className="w-5 h-5" />}
              title="Precision Scoring"
              description="Shot-by-shot scoring for target events (0-10 per shot) and hit tracking for clay pigeon rounds."
            />
            <FeatureCard
              icon={<BarChart3 className="w-5 h-5" />}
              title="Live Leaderboards"
              description="Real-time rankings with automatic calculations, averages, and tie-break resolution."
            />
            <FeatureCard
              icon={<Users className="w-5 h-5" />}
              title="Participant Management"
              description="Register shooters, manage rosters, and track participation across all events."
            />
            <FeatureCard
              icon={<Shield className="w-5 h-5" />}
              title="Role-Based Access"
              description="Admin controls for full management, user access for personal stats and tournament views."
            />
            <FeatureCard
              icon={<Crosshair className="w-5 h-5" />}
              title="Multi-Discipline"
              description="Support for target shooting (10 shots) and clay pigeon (25 targets) with series tracking."
            />
          </div>
        </div>
      </section>

      <section className="py-16 border-t">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatBlock value="2" label="Disciplines" />
            <StatBlock value="100+" label="Max Participants" />
            <StatBlock value="10" label="Shots Per Series" />
            <StatBlock value="Live" label="Leaderboards" />
          </div>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">RangeScore</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Hunters Shooting Range Tournament Management System
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="hover-elevate">
      <CardContent className="p-5">
        <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center text-primary mb-3">
          {icon}
        </div>
        <h3 className="font-semibold mb-1.5">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  );
}

function StatBlock({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold text-primary">{value}</div>
      <div className="text-sm text-muted-foreground mt-1">{label}</div>
    </div>
  );
}
