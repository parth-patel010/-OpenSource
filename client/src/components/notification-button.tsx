import { useState } from "react";
import { Bell, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNotification } from "@/hooks/use-notification";
import { cn } from "@/lib/utils";

interface NotificationButtonProps {
  hotelSlug: string;
  className?: string;
  style?: React.CSSProperties;
  buttonText?: string;
  icon?: 'bell' | 'phone';
}

export default function NotificationButton({ 
  hotelSlug, 
  className, 
  style, 
  buttonText = "Notify Staff", 
  icon = 'bell' 
}: NotificationButtonProps) {
  const { sendNotification, isOnCooldown, timeLeft } = useNotification(hotelSlug);
  const [showDialog, setShowDialog] = useState(false);
  const [tableNumber, setTableNumber] = useState("");

  const handleNotifyClick = () => {
    if (isOnCooldown) return;
    setShowDialog(true);
  };

  const handleConfirm = async () => {
    if (tableNumber.trim()) {
      await sendNotification(tableNumber.trim());
      setShowDialog(false);
      setTableNumber("");
    }
  };

  const handleCancel = () => {
    setShowDialog(false);
    setTableNumber("");
  };

  return (
    <>
      <Button
        onClick={handleNotifyClick}
        disabled={isOnCooldown}
        variant="outline"
        size="sm"
        style={style}
        className={cn(
          "relative bg-white hover:bg-red-50 border-red-200 hover:border-red-300 text-red-600 hover:text-red-700 transition-all duration-200",
          isOnCooldown && "opacity-60 cursor-not-allowed",
          className
        )}
      >
        {icon === 'phone' ? (
          <Phone className="w-4 h-4 mr-2" />
        ) : (
          <Bell className="w-4 h-4 mr-2 animate-pulse" />
        )}
        {isOnCooldown ? (
          <span className="text-sm font-medium">
            Wait {timeLeft}s
          </span>
        ) : (
          <span className="text-sm font-medium">
            {buttonText}
          </span>
        )}
        
        {/* Red notification dot */}
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
      </Button>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Bell className="w-5 h-5 text-red-600" />
              <span>Request Staff Assistance</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="tableNumber">Table Number</Label>
              <Input
                id="tableNumber"
                type="text"
                placeholder="Enter your table number"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="w-full"
                autoFocus
              />
            </div>
            
            <div className="flex space-x-3 pt-4">
              <Button
                onClick={handleConfirm}
                disabled={!tableNumber.trim()}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                Confirm
              </Button>
              <Button
                onClick={handleCancel}
                variant="outline"
                className="flex-1 bg-green-50 hover:bg-green-100 border-green-200 text-green-700 hover:text-green-800"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}