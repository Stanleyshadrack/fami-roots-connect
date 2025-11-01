import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useContributions } from "@/hooks/useContributions";
import { useAuth } from "@/hooks/useAuth";

interface EventPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventTitle: string;
}

export default function EventPaymentDialog({ open, onOpenChange, eventTitle }: EventPaymentDialogProps) {
  const { toast } = useToast();
  const { addContribution } = useContributions();
  const { user } = useAuth();
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid payment amount.",
        variant: "destructive",
      });
      return;
    }

    if (!user) {
      toast({
        title: "Not Logged In",
        description: "You must be logged in to make a payment.",
        variant: "destructive",
      });
      return;
    }

    addContribution({
      memberId: user.id,
      memberName: user.email || "Anonymous",
      projectId: `event-${eventTitle.toLowerCase().replace(/\s+/g, "-")}`,
      projectName: eventTitle,
      amount: parseFloat(amount),
      message: message || undefined,
    });

    toast({
      title: "Payment Submitted",
      description: `Your contribution of $${amount} for ${eventTitle} has been recorded.`,
    });

    setAmount("");
    setMessage("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Make Contribution</DialogTitle>
          <DialogDescription>
            Contribute to {eventTitle}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message (optional)</Label>
            <Textarea
              id="message"
              placeholder="Add a note about your contribution..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Submit Contribution
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
