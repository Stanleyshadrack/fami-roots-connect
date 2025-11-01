import { Calendar, MapPin, Users } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import EventPaymentDialog from "./EventPaymentDialog";

interface EventCardProps {
  title: string;
  date: string;
  location: string;
  type: "FAMILY" | "GENERAL";
  attendees?: number;
  description?: string;
}

export default function EventCard({ title, date, location, type, attendees, description }: EventCardProps) {
  const [paymentOpen, setPaymentOpen] = useState(false);

  return (
    <>
      <Card className="overflow-hidden transition-all hover:shadow-medium border-border/50 group">
        <div className={cn(
          "h-2 w-full",
          type === "FAMILY" ? "bg-family" : "bg-general"
        )} />
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                {title}
              </h3>
              {description && (
                <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
              )}
            </div>
            <Badge variant={type === "FAMILY" ? "default" : "secondary"} className={cn(
              type === "FAMILY" ? "bg-family/20 text-family border-family/30" : "bg-general/20 text-general border-general/30"
            )}>
              {type === "FAMILY" ? "Family" : "General"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="h-4 w-4 mr-2" />
                <span>{date}</span>
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 mr-2" />
                <span>{location}</span>
              </div>
              {attendees !== undefined && (
                <div className="flex items-center text-sm text-muted-foreground">
                  <Users className="h-4 w-4 mr-2" />
                  <span>{attendees} attending</span>
                </div>
              )}
            </div>
            <Button 
              onClick={() => setPaymentOpen(true)}
              className="w-full"
              size="sm"
            >
              Make Payment
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <EventPaymentDialog 
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        eventTitle={title}
      />
    </>
  );
}
