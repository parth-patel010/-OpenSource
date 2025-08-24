import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Search, 
  Edit3, 
  Trash2, 
  Eye, 
  Phone, 
  MapPin,
  Plus,
  Building2,
  Globe,
  Calendar,
  Banknote,
  AlertTriangle,
  Key,
  Users
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from "@/components/ui/alert-dialog";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import HotelFormModal from "./hotel-form-modal";

export default function Hotels() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [hotelToDelete, setHotelToDelete] = useState<any>(null);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [selectedHotelForPassword, setSelectedHotelForPassword] = useState<any>(null);
  const [newPassword, setNewPassword] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: hotels, isLoading } = useQuery({
    queryKey: ["/api/admin/hotels"],
    queryFn: async () => {
      const response = await fetch("/api/admin/hotels", {
        credentials: "include",
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch hotels");
      }
      
      return response.json();
    },
  });

  const deleteHotelMutation = useMutation({
    mutationFn: async (hotelId: number) => {
      const response = await fetch(`/api/admin/hotels/${hotelId}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to delete hotel");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Hotel Deleted",
        description: "Hotel has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/hotels"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard/stats"] });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Failed to delete hotel. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredHotels = hotels?.filter((hotel: any) =>
    hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hotel.address?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const handleCreate = () => {
    setLocation("/admin2025/register-hotel");
  };

  const handleEdit = (hotel: any) => {
    setSelectedHotel(hotel);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleDelete = (hotel: any) => {
    setHotelToDelete(hotel);
    setIsDeleteDialogOpen(true);
  };

  const handlePasswordChange = (hotel: any) => {
    setSelectedHotelForPassword(hotel);
    setNewPassword("");
    setIsPasswordDialogOpen(true);
  };

  const changePasswordMutation = useMutation({
    mutationFn: async ({ hotelId, password }: { hotelId: number; password: string }) => {
      const response = await fetch(`/api/admin/hotels/${hotelId}/password`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        throw new Error("Failed to change password");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Password Changed",
        description: "Hotel password has been updated successfully.",
      });
      setIsPasswordDialogOpen(false);
      setSelectedHotelForPassword(null);
      setNewPassword("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to change password",
        variant: "destructive",
      });
    },
  });

  const handleViewMenu = (hotel: any) => {
    // Open the hotel's menu in a new tab
    const menuUrl = `/${hotel.slug}/menu`;
    window.open(menuUrl, '_blank');
  };

  const confirmDelete = () => {
    if (hotelToDelete) {
      deleteHotelMutation.mutate(hotelToDelete.id);
      setIsDeleteDialogOpen(false);
      setHotelToDelete(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-gray-600">Loading hotels...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 w-full">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-gray-900">Hotels Management</h1>
          <p className="text-gray-600 mt-1">Manage registered hotels and their QR menu systems</p>
        </div>
        <div className="flex-shrink-0">
          <Button 
            className="bg-[var(--primary-blue)] hover:bg-blue-700 whitespace-nowrap" 
            onClick={handleCreate}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add New Hotel
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search hotels by name or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="px-3 py-1">
                Total: {hotels?.length || 0}
              </Badge>
              <Badge variant="outline" className="px-3 py-1 bg-green-50 text-green-700">
                Active: {hotels?.filter((h: any) => h.status === 'active').length || 0}
              </Badge>
              <Badge variant="outline" className="px-3 py-1 bg-yellow-50 text-yellow-700">
                Pending: {hotels?.filter((h: any) => h.status === 'pending').length || 0}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hotels Grid */}
      {filteredHotels.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Building2 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Hotels Found</h3>
            <p className="text-gray-500">
              {searchTerm ? "No hotels match your search criteria." : "No hotels have been registered yet."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHotels.map((hotel: any, index: number) => (
            <motion.div
              key={hotel.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-all duration-300 group cursor-pointer" onClick={() => handleViewMenu(hotel)}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-semibold text-lg">
                        {hotel.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <CardTitle className="text-lg font-semibold text-gray-900">
                          {hotel.name}
                        </CardTitle>
                        <Badge 
                          variant={hotel.status === 'active' ? 'default' : 'secondary'}
                          className={`mt-1 ${
                            hotel.status === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {hotel.status === 'active' ? 'Active' : 'Pending'}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewMenu(hotel);
                        }}
                        title="View Menu"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(hotel);
                        }}
                        title="Edit Hotel"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePasswordChange(hotel);
                        }}
                        title="Change Password"
                      >
                        <Key className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(hotel);
                        }}
                        disabled={deleteHotelMutation.isPending}
                        title="Delete Hotel"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Contact Information */}
                  <div className="space-y-2">
                    {hotel.address && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="truncate">{hotel.address}</span>
                      </div>
                    )}
                    {hotel.phone && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span>{hotel.phone}</span>
                      </div>
                    )}
                    {hotel.email && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Globe className="w-4 h-4 text-gray-400" />
                        <span className="truncate">{hotel.email}</span>
                      </div>
                    )}
                  </div>

                  {/* Statistics */}
                  <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
                    <div className="text-center">
                      <div className="flex items-center justify-center space-x-1">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="text-lg font-semibold text-gray-900">
                          {hotel.visit_count || 0}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">Menu Visits</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center space-x-1">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-lg font-semibold text-gray-900">
                          {hotel.menu_items_count || 0}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">Menu Items</p>
                    </div>
                  </div>

                  {/* Priority and Payment */}


                  {/* Registration Date */}
                  <div className="text-xs text-gray-500 pt-2 border-t border-gray-100">
                    Registered: {formatDate(hotel.created_at)}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Hotel Form Modal */}
      <HotelFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        hotel={selectedHotel}
        mode={modalMode}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span>Delete Hotel</span>
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{hotelToDelete?.name}</strong>? 
              This action cannot be undone and will remove all associated data including 
              menu items, QR codes, and analytics.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteHotelMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleteHotelMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteHotelMutation.isPending ? "Deleting..." : "Delete Hotel"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Password Change Dialog */}
      <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Key className="w-5 h-5 text-blue-600" />
              <span>Change Password</span>
            </DialogTitle>
            <DialogDescription>
              Change the login password for "<strong>{selectedHotelForPassword?.name}</strong>".
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (minimum 6 characters)"
                minLength={6}
              />
              {newPassword.length > 0 && newPassword.length < 6 && (
                <p className="text-sm text-red-600">Password must be at least 6 characters long</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsPasswordDialogOpen(false)}
              disabled={changePasswordMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedHotelForPassword && newPassword.length >= 6) {
                  changePasswordMutation.mutate({
                    hotelId: selectedHotelForPassword.id,
                    password: newPassword,
                  });
                }
              }}
              disabled={changePasswordMutation.isPending || newPassword.length < 6}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {changePasswordMutation.isPending ? "Changing..." : "Change Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}