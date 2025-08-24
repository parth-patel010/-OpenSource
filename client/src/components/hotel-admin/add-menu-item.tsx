import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface AddMenuItemProps {
  hotelName: string;
  onBack: () => void;
}

interface MenuCategory {
  id: number;
  name: string;
  hotel_id: number;
}

export default function AddMenuItem({ hotelName, onBack }: AddMenuItemProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    veg_type: "veg"
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch categories
  const { data: categories = [], isLoading: categoriesLoading } = useQuery<MenuCategory[]>({
    queryKey: ['/api/hotel/categories'],
  });

  // Add menu item mutation
  const addMenuItemMutation = useMutation({
    mutationFn: async (itemData: any) => {
      return await apiRequest('/api/hotel/menu-items', 'POST', itemData);
    },
    onSuccess: () => {
      toast({
        title: "Menu Item Added",
        description: "New menu item has been added successfully",
      });
      setFormData({ name: "", description: "", price: "", category_id: "", veg_type: "veg" });
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/menu-items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/dashboard/stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add menu item",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.category_id && formData.price) {
      addMenuItemMutation.mutate({
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category_id: parseInt(formData.category_id),
        veg_type: formData.veg_type
      });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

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
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Add Menu Item</h1>
            <p className="text-gray-600 mt-1">Add a new item to your menu</p>
          </div>
        </div>
      </div>

      {/* Add Menu Item Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
              <Plus className="w-5 h-5 text-[var(--primary-blue)]" />
              <span>New Menu Item</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Category Selection */}
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                {categoriesLoading ? (
                  <div className="animate-pulse bg-gray-200 h-10 rounded-md"></div>
                ) : categories.length === 0 ? (
                  <div className="text-center p-6 bg-gray-50 rounded-lg">
                    <p className="text-gray-600 mb-4">No categories found. You need to create a category first.</p>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={onBack}
                    >
                      Go to Menu Template
                    </Button>
                  </div>
                ) : (
                  <Select value={formData.category_id} onValueChange={(value) => handleInputChange('category_id', value)}>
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
                )}
              </div>

              {/* Item Name */}
              <div className="space-y-2">
                <Label htmlFor="name">Item Name *</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="e.g., Grilled Salmon, Caesar Salad"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the ingredients, preparation, or special features of this item"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={3}
                />
              </div>

              {/* Vegetarian Type */}
              <div className="space-y-2">
                <Label htmlFor="veg_type">Food Type *</Label>
                <Select value={formData.veg_type} onValueChange={(value) => handleInputChange('veg_type', value)}>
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

              {/* Price */}
              <div className="space-y-2">
                <Label htmlFor="price">Price *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">₹</span>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className="pl-7"
                    value={formData.price}
                    onChange={(e) => handleInputChange('price', e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onBack}
                  className="w-full sm:w-auto order-2 sm:order-1"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-[var(--primary-blue)] hover:bg-blue-700 w-full sm:w-auto order-1 sm:order-2"
                  disabled={addMenuItemMutation.isPending || !formData.name || !formData.category_id || !formData.price}
                >
                  {addMenuItemMutation.isPending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Add Menu Item
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}