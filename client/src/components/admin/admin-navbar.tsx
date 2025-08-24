import { QrCode, LogOut, User } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import logoImage from "@/assets/logo.png";

interface AdminNavbarProps {
  adminEmail?: string;
  onLogout?: () => void;
}

export default function AdminNavbar({ adminEmail, onLogout }: AdminNavbarProps) {
  const { toast } = useToast();

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
      onLogout?.();
    },
    onError: () => {
      toast({
        title: "Logout Failed",
        description: "There was an error logging out. Please try again.",
        variant: "destructive",
      });
    },
  });
  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3 fixed w-full top-0 z-[60]">
      <div className="flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <img 
            src={logoImage} 
            alt="EatNSay Logo" 
            className="w-8 h-8 object-contain"
          />
          <span className="text-xl font-bold text-[var(--text-primary)] hidden sm:block">EatNSay</span>
          <span className="text-sm font-medium text-gray-500 hidden md:block">Admin Panel</span>
        </div>

        {/* Admin Info and Logout */}
        <div className="flex items-center space-x-3">
          {adminEmail && (
            <div className="hidden md:flex items-center space-x-2 text-sm text-gray-600">
              <User className="w-4 h-4" />
              <span>{adminEmail}</span>
            </div>
          )}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="flex items-center space-x-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">
              {logoutMutation.isPending ? "Logging out..." : "Logout"}
            </span>
          </Button>
        </div>
      </div>
    </nav>
  );
}