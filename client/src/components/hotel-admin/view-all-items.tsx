import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Edit3, Trash2, Plus, Search, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ViewAllItemsProps {
  hotelName: string;
  onBack: () => void;
  onAddItem: () => void;
}

interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category_id: number;
  veg_type?: string;
  category?: {
    name: string;
  };
}

interface MenuCategory {
  id: number;
  name: string;
}

export default function ViewAllItems({ hotelName, onBack, onAddItem }: ViewAllItemsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    veg_type: "veg"
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const getVegTypeIndicator = (vegType: string) => {
    switch (vegType) {
      case 'veg':
        return { color: '#22c55e', label: 'Vegetarian' }; // Green
      case 'non-veg':
        return { color: '#ef4444', label: 'Non-Vegetarian' }; // Red
      case 'semi-veg':
        return { color: '#eab308', label: 'Semi-Vegetarian' }; // Yellow
      default:
        return { color: '#22c55e', label: 'Vegetarian' }; // Default to veg
    }
  };

  // Fetch menu items
  const { data: menuItems = [], isLoading: itemsLoading } = useQuery<MenuItem[]>({
    queryKey: ['/api/hotel/menu-items'],
  });

  // Fetch categories for filter
  const { data: categories = [] } = useQuery<MenuCategory[]>({
    queryKey: ['/api/hotel/categories'],
  });

  // Delete menu item mutation
  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      return await apiRequest(`/api/hotel/menu-items/${itemId}`, 'DELETE');
    },
    onSuccess: () => {
      toast({
        title: "Item Deleted",
        description: "Menu item has been deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/menu-items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/dashboard/stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete menu item",
        variant: "destructive",
      });
    }
  });

  // Edit menu item mutation
  const editItemMutation = useMutation({
    mutationFn: async ({ id, itemData }: { id: number; itemData: any }) => {
      return await apiRequest(`/api/hotel/menu-items/${id}`, 'PATCH', itemData);
    },
    onSuccess: () => {
      toast({
        title: "Item Updated",
        description: "Menu item has been updated successfully",
      });
      setIsEditDialogOpen(false);
      setEditingItem(null);
      setEditFormData({ name: "", description: "", price: "", category_id: "" });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/menu-items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/dashboard/stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update menu item",
        variant: "destructive",
      });
    }
  });

  // Filter and search items
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || item.category_id.toString() === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDeleteItem = (itemId: number, itemName: string) => {
    if (window.confirm(`Are you sure you want to delete "${itemName}"?`)) {
      deleteItemMutation.mutate(itemId);
    }
  };

  const handleEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setEditFormData({
      name: item.name,
      description: item.description || "",
      price: item.price.toString(),
      category_id: item.category_id.toString(),
      veg_type: item.veg_type || "veg"
    });
    setIsEditDialogOpen(true);
  };

  const handleEditInputChange = (field: string, value: string) => {
    setEditFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem && editFormData.name && editFormData.category_id && editFormData.price) {
      editItemMutation.mutate({
        id: editingItem.id,
        itemData: {
          name: editFormData.name,
          description: editFormData.description,
          price: parseFloat(editFormData.price),
          category_id: parseInt(editFormData.category_id),
          veg_type: editFormData.veg_type
        }
      });
    }
  };

  if (itemsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">All Menu Items</h1>
              <p className="text-gray-600 mt-1">Loading menu items...</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-6 bg-gray-200 rounded w-1/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">All Menu Items</h1>
            <p className="text-gray-600 mt-1">{filteredItems.length} items found</p>
          </div>
        </div>
        <Button 
          className="bg-[var(--primary-blue)] hover:bg-blue-700"
          onClick={onAddItem}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Menu Item
        </Button>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="sm:w-48">
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger>
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Menu Items Grid */}
      {filteredItems.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm || filterCategory !== "all" ? "No items found" : "No menu items"}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || filterCategory !== "all" 
                ? "Try adjusting your search or filter criteria"
                : "Start by adding your first menu item"
              }
            </p>
            <Button 
              className="bg-[var(--primary-blue)] hover:bg-blue-700"
              onClick={onAddItem}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Menu Item
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full border border-gray-300 flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: getVegTypeIndicator(item.veg_type || 'veg').color }}
                          title={getVegTypeIndicator(item.veg_type || 'veg').label}
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-white opacity-90"></div>
                        </div>
                        <CardTitle className="text-lg font-semibold text-gray-900 truncate">
                          {item.name}
                        </CardTitle>
                      </div>
                      {item.category && (
                        <Badge variant="secondary" className="mt-1">
                          {item.category.name}
                        </Badge>
                      )}
                    </div>
                    <div className="flex space-x-1 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-gray-500 hover:text-blue-600"
                        onClick={() => handleEditItem(item)}
                        disabled={editItemMutation.isPending}
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-gray-500 hover:text-red-600"
                        onClick={() => handleDeleteItem(item.id, item.name)}
                        disabled={deleteItemMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {item.description && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-green-600">
                      ₹{typeof item.price === 'string' ? parseFloat(item.price).toFixed(2) : item.price.toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Edit Menu Item Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Menu Item</DialogTitle>
            <DialogDescription>
              Update the menu item details below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-item-name">Item Name *</Label>
              <Input
                id="edit-item-name"
                type="text"
                value={editFormData.name}
                onChange={(e) => handleEditInputChange('name', e.target.value)}
                placeholder="e.g., Grilled Salmon, Caesar Salad"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-item-description">Description</Label>
              <Textarea
                id="edit-item-description"
                value={editFormData.description}
                onChange={(e) => handleEditInputChange('description', e.target.value)}
                placeholder="Brief description of the item"
                rows={3}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-item-price">Price (₹) *</Label>
              <Input
                id="edit-item-price"
                type="number"
                step="0.01"
                value={editFormData.price}
                onChange={(e) => handleEditInputChange('price', e.target.value)}
                placeholder="0.00"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-item-category">Category *</Label>
              <Select 
                value={editFormData.category_id} 
                onValueChange={(value) => handleEditInputChange('category_id', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Vegetarian Type */}
            <div className="space-y-2">
              <Label htmlFor="edit-veg-type">Food Type *</Label>
              <Select value={editFormData.veg_type} onValueChange={(value) => handleEditInputChange('veg_type', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select food type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="veg">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <span>Vegetarian</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="non-veg">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <span>Non-Vegetarian</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="semi-veg">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <span>Semi-Vegetarian</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex justify-end space-x-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
                disabled={editItemMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={editItemMutation.isPending || !editFormData.name.trim() || !editFormData.price || !editFormData.category_id}
              >
                {editItemMutation.isPending ? "Updating..." : "Update Item"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}