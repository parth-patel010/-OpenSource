import { AlertTriangle, X, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { type HotelNotification } from "@/hooks/use-hotel-admin-notifications";

interface StaffAlertPopupProps {
  notification: HotelNotification | null;
  isOpen: boolean;
  onDismiss: () => void;
}

export default function StaffAlertPopup({ notification, isOpen, onDismiss }: StaffAlertPopupProps) {
  if (!notification) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onDismiss}>
      <DialogContent className="sm:max-w-md border-red-200 bg-red-50">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 text-red-800">
            <div className="flex items-center justify-center w-10 h-10 bg-red-600 rounded-full animate-pulse">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-bold">Staff Alert!</div>
              <div className="text-sm font-normal text-red-600">Customer needs assistance</div>
            </div>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* Table Number - Large Display */}
          <div className="text-center py-6 bg-white rounded-lg border-2 border-red-200">
            <div className="text-sm text-gray-600 mb-2">Table Number</div>
            <div className="text-4xl font-bold text-red-600 mb-2">
              {notification.table_number}
            </div>
            <Badge variant="destructive" className="animate-pulse">
              Immediate Attention Required
            </Badge>
          </div>

          {/* Message */}
          <div className="bg-white p-4 rounded-lg border border-red-200">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">
                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
              </span>
            </div>
            <p className="text-gray-800 font-medium">
              {notification.message}
            </p>
            {notification.customer_name && (
              <p className="text-sm text-gray-600 mt-2">
                Customer: {notification.customer_name}
              </p>
            )}
          </div>

          {/* Action Button */}
          <div className="pt-4">
            <Button
              onClick={onDismiss}
              className="w-full bg-red-600 hover:bg-red-700 text-white text-lg py-3"
              size="lg"
            >
              <X className="w-5 h-5 mr-2" />
              Acknowledge Alert
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}