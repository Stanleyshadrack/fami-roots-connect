import Layout from "@/components/Layout";
import StatCard from "@/components/StatCard";
import EventCard from "@/components/EventCard";
import { Users, Calendar, DollarSign, TrendingUp } from "lucide-react";

const upcomingEvents = [
  {
    title: "Annual Family Reunion",
    date: "June 15, 2025",
    location: "Central Park",
    type: "FAMILY" as const,
    attendees: 45,
    description: "Our yearly gathering to celebrate family bonds and create memories together."
  },
  {
    title: "Community Fundraiser",
    date: "May 20, 2025",
    location: "Community Center",
    type: "GENERAL" as const,
    attendees: 120,
    description: "Join us in supporting local education initiatives."
  },
  {
    title: "Grandma's 90th Birthday",
    date: "July 8, 2025",
    location: "Family Estate",
    type: "FAMILY" as const,
    attendees: 35,
    description: "Celebrating nine decades of wisdom, love, and family leadership."
  },
];

export default function Dashboard() {
  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Welcome to FamLink</h1>
          <p className="text-muted-foreground text-lg">Managing family connections, one generation at a time</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Family Members"
            value={124}
            icon={Users}
            trend="5 new this month"
            color="primary"
          />
          <StatCard
            title="Upcoming Events"
            value={8}
            icon={Calendar}
            trend="3 family, 5 general"
            color="family"
          />
          <StatCard
            title="Total Contributions"
            value="$45,230"
            icon={DollarSign}
            trend="+12% from last quarter"
            color="accent"
          />
          <StatCard
            title="Active Projects"
            value={4}
            icon={TrendingUp}
            trend="2 fully funded"
            color="general"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Upcoming Events</h2>
            <a href="/events" className="text-primary hover:text-primary/80 font-medium text-sm transition-colors">
              View all →
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingEvents.map((event, index) => (
              <EventCard key={index} {...event} />
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
