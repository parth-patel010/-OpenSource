import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Edit3, Trash2, Plus, Search, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ViewAllCategoriesProps {
  hotelName: string;
  onBack: () => void;
  onViewItems: () => void;
}

interface MenuCategory {
  id: number;
  name: string;
  hotel_id: number;
  itemCount?: number;
}

export default function ViewAllCategories({ hotelName, onBack, onViewItems }: ViewAllCategoriesProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [editCategoryName, setEditCategoryName] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch categories
  const { data: categories = [], isLoading: categoriesLoading } = useQuery<MenuCategory[]>({
    queryKey: ['/api/hotel/categories'],
  });

  // Fetch menu items to count items per category
  const { data: menuItems = [] } = useQuery<any[]>({
    queryKey: ['/api/hotel/menu-items'],
  });

  // Delete category mutation
  const deleteCategoryMutation = useMutation({
    mutationFn: async (categoryId: number) => {
      return await apiRequest(`/api/hotel/categories/${categoryId}`, 'DELETE');
    },
    onSuccess: () => {
      toast({
        title: "Category Deleted",
        description: "Category has been deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/categories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/menu-items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/dashboard/stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete category",
        variant: "destructive",
      });
    }
  });

  // Edit category mutation
  const editCategoryMutation = useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      return await apiRequest(`/api/hotel/categories/${id}`, 'PATCH', { name });
    },
    onSuccess: () => {
      toast({
        title: "Category Updated",
        description: "Category has been updated successfully",
      });
      setIsEditDialogOpen(false);
      setEditingCategory(null);
      setEditCategoryName("");
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/categories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/dashboard/stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update category",
        variant: "destructive",
      });
    }
  });

  // Add item counts to categories
  const categoriesWithCounts = categories.map(category => ({
    ...category,
    itemCount: menuItems.filter(item => item.category_id === category.id).length
  }));

  // Filter categories based on search
  const filteredCategories = categoriesWithCounts.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteCategory = (categoryId: number, categoryName: string, itemCount: number) => {
    if (itemCount > 0) {
      toast({
        title: "Cannot Delete Category",
        description: `This category contains ${itemCount} item(s). Delete the items first.`,
        variant: "destructive",
      });
      return;
    }

    if (window.confirm(`Are you sure you want to delete "${categoryName}"?`)) {
      deleteCategoryMutation.mutate(categoryId);
    }
  };

  const handleEditCategory = (category: MenuCategory) => {
    setEditingCategory(category);
    setEditCategoryName(category.name);
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory && editCategoryName.trim()) {
      editCategoryMutation.mutate({
        id: editingCategory.id,
        name: editCategoryName.trim()
      });
    }
  };

  if (categoriesLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">All Categories</h1>
              <p className="text-gray-600 mt-1">Loading categories...</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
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
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">All Categories</h1>
            <p className="text-gray-600 mt-1">{filteredCategories.length} categories found</p>
          </div>
        </div>
        <Button 
          variant="outline"
          onClick={onViewItems}
        >
          <Eye className="w-4 h-4 mr-2" />
          View All Items
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Categories Grid */}
      {filteredCategories.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? "No categories found" : "No categories"}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm 
                ? "Try adjusting your search criteria"
                : "Start by creating your first menu category"
              }
            </p>
            <Button 
              variant="outline"
              onClick={onBack}
            >
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg font-semibold text-gray-900 truncate">
                        {category.name}
                      </CardTitle>
                      <Badge 
                        variant={category.itemCount === 0 ? "outline" : "secondary"} 
                        className="mt-1"
                      >
                        {category.itemCount} item{category.itemCount !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                    <div className="flex space-x-1 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-gray-500 hover:text-blue-600"
                        onClick={() => handleEditCategory(category)}
                        disabled={editCategoryMutation.isPending}
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-gray-500 hover:text-red-600"
                        onClick={() => handleDeleteCategory(category.id, category.name, category.itemCount || 0)}
                        disabled={deleteCategoryMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {category.itemCount === 0 ? (
                      <p className="text-gray-500 text-sm">No items in this category yet</p>
                    ) : (
                      <div className="text-sm text-gray-600">
                        Contains {category.itemCount} menu item{category.itemCount !== 1 ? 's' : ''}
                      </div>
                    )}
                    
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={onViewItems}
                        className="text-xs"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View Items
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Edit Category Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>
              Update the category name below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-category-name">Category Name</Label>
              <Input
                id="edit-category-name"
                type="text"
                value={editCategoryName}
                onChange={(e) => setEditCategoryName(e.target.value)}
                placeholder="Enter category name"
                required
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
                disabled={editCategoryMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={editCategoryMutation.isPending || !editCategoryName.trim()}
              >
                {editCategoryMutation.isPending ? "Updating..." : "Update Category"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}