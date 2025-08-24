import { useState } from "react";
import { Phone, User, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface CustomerCallStaffPopupProps {
  isOpen: boolean;
  onClose: () => void;
  hotelSlug: string;
}

interface StaffRequest {
  table_number: string;
  customer_name?: string;
  message: string;
}

export default function CustomerCallStaffPopup({ isOpen, onClose, hotelSlug }: CustomerCallStaffPopupProps) {
  const [tableNumber, setTableNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const callStaffMutation = useMutation({
    mutationFn: (data: StaffRequest) => 
      apiRequest(`/api/${hotelSlug}/call-staff`, "POST", data),
    onSuccess: () => {
      toast({
        title: "Staff Notified!",
        description: "Your request has been sent to the hotel staff. They will assist you shortly.",
      });
      setTableNumber("");
      setCustomerName("");
      onClose();
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to notify staff. Please try again.",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!tableNumber.trim()) {
      toast({
        variant: "destructive",
        title: "Table Number Required",
        description: "Please enter your table number.",
      });
      return;
    }

    const message = customerName 
      ? `Customer ${customerName} at table ${tableNumber} is requesting assistance`
      : `Customer at table ${tableNumber} is requesting assistance`;

    callStaffMutation.mutate({
      table_number: tableNumber.trim(),
      customer_name: customerName.trim() || undefined,
      message,
    });
  };

  const handleClose = () => {
    setTableNumber("");
    setCustomerName("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md border-blue-200 bg-blue-50">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3 text-blue-800">
            <div className="flex items-center justify-center w-12 h-12 bg-blue-600 rounded-full">
              <Phone className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-xl font-bold">Call Staff</div>
              <div className="text-sm font-normal text-blue-600">Request assistance from hotel staff</div>
            </div>
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          {/* Table Number - Required */}
          <div className="space-y-2">
            <Label htmlFor="table-number" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
              <Hash className="w-4 h-4" />
              <span>Table Number *</span>
            </Label>
            <Input
              id="table-number"
              type="text"
              placeholder="Enter your table number"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              className="text-lg text-center font-bold border-2 border-blue-200 focus:border-blue-500"
              required
              autoFocus
            />
          </div>

          {/* Customer Name - Optional */}
          <div className="space-y-2">
            <Label htmlFor="customer-name" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
              <User className="w-4 h-4" />
              <span>Your Name (Optional)</span>
            </Label>
            <Input
              id="customer-name"
              type="text"
              placeholder="Enter your name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="border-2 border-blue-200 focus:border-blue-500"
            />
          </div>

          {/* Info Message */}
          <div className="bg-blue-100 p-4 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Please note:</strong> Hotel staff will be immediately notified and will assist you as soon as possible.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1 border-gray-300 hover:bg-gray-50"
              disabled={callStaffMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              disabled={callStaffMutation.isPending}
            >
              {callStaffMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Notifying...
                </>
              ) : (
                <>
                  <Phone className="w-4 h-4 mr-2" />
                  Notify Staff
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}