import Layout from "@/components/Layout";
import EventCard from "@/components/EventCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AddEventDialog from "@/components/AddEventDialog";
import { usePermissions } from "@/hooks/usePermissions";

const familyEvents = [
  {
    title: "Annual Family Reunion",
    date: "June 15, 2025",
    location: "Central Park",
    type: "FAMILY" as const,
    attendees: 45,
    description: "Our yearly gathering to celebrate family bonds."
  },
  {
    title: "Grandma's 90th Birthday",
    date: "July 8, 2025",
    location: "Family Estate",
    type: "FAMILY" as const,
    attendees: 35,
    description: "Celebrating nine decades of wisdom and love."
  },
  {
    title: "Family Council Meeting",
    date: "April 30, 2025",
    location: "Virtual",
    type: "FAMILY" as const,
    attendees: 12,
    description: "Quarterly governance and decision-making session."
  },
];

const generalEvents = [
  {
    title: "Community Fundraiser",
    date: "May 20, 2025",
    location: "Community Center",
    type: "GENERAL" as const,
    attendees: 120,
    description: "Supporting local education initiatives."
  },
  {
    title: "Cultural Heritage Festival",
    date: "August 12, 2025",
    location: "Downtown Plaza",
    type: "GENERAL" as const,
    attendees: 200,
    description: "Celebrating our roots and traditions."
  },
  {
    title: "Charity Marathon",
    date: "September 5, 2025",
    location: "City Stadium",
    type: "GENERAL" as const,
    attendees: 350,
    description: "Running for a cause we all believe in."
  },
];

export default function Events() {
  const { canAdd } = usePermissions();
  
  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Events</h1>
            <p className="text-muted-foreground text-lg">Family gatherings and community activities</p>
          </div>
          {canAdd("events") && <AddEventDialog />}
        </div>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3 mb-8">
            <TabsTrigger value="all">All Events</TabsTrigger>
            <TabsTrigger value="family">Family</TabsTrigger>
            <TabsTrigger value="general">General</TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...familyEvents, ...generalEvents]
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                .map((event, index) => (
                  <EventCard key={index} {...event} />
                ))}
            </div>
          </TabsContent>
          
          <TabsContent value="family" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {familyEvents.map((event, index) => (
                <EventCard key={index} {...event} />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="general" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {generalEvents.map((event, index) => (
                <EventCard key={index} {...event} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
