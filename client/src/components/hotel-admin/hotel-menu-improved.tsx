import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Upload, 
  PlusCircle, 
  FileText, 
  Trash2, 
  Eye,
  Edit3,
  AlertCircle,
  X
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface HotelMenuProps {
  hotelName: string;
  onNavigateToTemplate?: () => void;
}

export default function HotelMenu({ hotelName, onNavigateToTemplate }: HotelMenuProps) {
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [showDeleteAll, setShowDeleteAll] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch existing menu images
  const { data: existingImages = [], isLoading: imagesLoading } = useQuery({
    queryKey: ['/api/hotel/menu-images'],
  });

  // Fetch dashboard stats to check if template exists
  const { data: dashboardStats } = useQuery({
    queryKey: ['/api/hotel/dashboard/stats'],
  });

  const hasTemplate = dashboardStats && (dashboardStats as any).totalCategories > 0;

  // Save images mutation
  const saveImagesMutation = useMutation({
    mutationFn: async (imageFile: File) => {
      // Convert file to base64 for demo purposes
      // In production, you'd upload to a cloud storage service
      const base64 = await fileToBase64(imageFile);
      
      return apiRequest("/api/hotel/menu-images", "POST", {
        image_url: base64,
        image_name: imageFile.name,
        file_size: imageFile.size,
        sort_order: (existingImages as any[]).length
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/menu-images'] });
      toast({
        title: "Image Uploaded",
        description: "Menu image has been saved successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload image.",
        variant: "destructive"
      });
    }
  });

  // Delete image mutation
  const deleteImageMutation = useMutation({
    mutationFn: async (imageId: number) => {
      return apiRequest(`/api/hotel/menu-images/${imageId}`, "DELETE", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/menu-images'] });
      toast({
        title: "Image Deleted",
        description: "Menu image has been removed."
      });
    }
  });

  // Delete all images mutation
  const deleteAllImagesMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("/api/hotel/menu-images", "DELETE", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/menu-images'] });
      setShowDeleteAll(false);
      toast({
        title: "All Images Deleted",
        description: "All menu images have been removed."
      });
    }
  });

  // Helper function to convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleUploadImages = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const totalImages = (existingImages as any[]).length + uploadedImages.length + files.length;
    
    if (totalImages > 6) {
      toast({
        title: "Upload Limit Exceeded",
        description: `Maximum 6 images allowed. You can upload ${6 - (existingImages as any[]).length - uploadedImages.length} more images.`,
        variant: "destructive"
      });
      return;
    }
    setUploadedImages([...uploadedImages, ...files]);
  };

  const removeImage = (index: number) => {
    setUploadedImages(uploadedImages.filter((_, i) => i !== index));
  };

  const handleSaveImages = async () => {
    for (const file of uploadedImages) {
      await saveImagesMutation.mutateAsync(file);
    }
    setUploadedImages([]);
  };

  const handleCreateMenu = () => {
    if (onNavigateToTemplate) {
      onNavigateToTemplate();
    } else {
      window.location.hash = "#template";
    }
  };

  const mockTemplateData = {
    name: "Elegant Restaurant Menu",
    categories: (dashboardStats as any)?.totalCategories || 0,
    items: (dashboardStats as any)?.totalMenuItems || 0,
    lastModified: "2 hours ago"
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Menu Management</h1>
          <p className="text-gray-600 mt-1">Upload menu images and create custom menu templates.</p>
        </div>
      </div>

      {/* Menu Images Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Upload className="w-5 h-5 text-[var(--primary-blue)]" />
              <span>Menu Images ({(existingImages as any[]).length}/6)</span>
            </div>
            {(existingImages as any[]).length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDeleteAll(true)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Clear All
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-600 text-sm">
            Upload up to 6 high-quality images of your menu. These work alongside your menu template.
          </p>

          {/* Existing Images */}
          {(existingImages as any[]).length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Current Images</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(existingImages as any[]).map((image: any) => (
                  <div key={image.id} className="relative group">
                    <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={image.image_url}
                        alt={image.image_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-xs text-gray-600 mt-1 truncate">{image.image_name}</p>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteImageMutation.mutate(image.id)}
                      className="absolute top-1 right-1 w-6 h-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      disabled={deleteImageMutation.isPending}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload Area - Only show if under limit */}
          {(existingImages as any[]).length < 6 && (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[var(--primary-blue)] transition-colors">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Menu Images</h3>
              <p className="text-gray-600 mb-4">Choose images to add to your menu</p>
              <label htmlFor="menu-upload" className="cursor-pointer">
                <Button asChild>
                  <span>Choose Files</span>
                </Button>
                <input
                  id="menu-upload"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleUploadImages}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-gray-500 mt-2">
                Can upload {6 - (existingImages as any[]).length} more images (up to 10MB each)
              </p>
            </div>
          )}

          {(existingImages as any[]).length >= 6 && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Maximum of 6 images reached. Remove some images to upload new ones.
              </AlertDescription>
            </Alert>
          )}

          {/* Pending Upload Images */}
          {uploadedImages.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Ready to Upload ({uploadedImages.length})</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {uploadedImages.map((file, index) => (
                  <div key={index} className="relative group">
                    <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-600 mt-1 truncate">{file.name}</p>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 w-6 h-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button 
                onClick={handleSaveImages}
                disabled={saveImagesMutation.isPending}
                className="w-full bg-[var(--primary-blue)] hover:bg-blue-700"
              >
                {saveImagesMutation.isPending ? "Uploading..." : "Save Images to Database"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Menu Template Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <PlusCircle className="w-5 h-5 text-[var(--primary-blue)]" />
            <span>Menu Template</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!hasTemplate ? (
            <>
              <p className="text-gray-600 text-sm">
                Design a custom menu template with categories, items, and pricing. Perfect for digital display.
              </p>
              <div className="border border-gray-200 rounded-lg p-6 text-center">
                <PlusCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Start with a Template</h3>
                <p className="text-gray-600 mb-4">Create a professional menu template for your restaurant.</p>
                <Button 
                  onClick={handleCreateMenu}
                  className="bg-[var(--primary-blue)] hover:bg-blue-700"
                >
                  Create Menu Template
                </Button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900">{mockTemplateData.name}</h3>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                  <span>{mockTemplateData.categories} categories</span>
                  <span>•</span>
                  <span>{mockTemplateData.items} items</span>
                  <span>•</span>
                  <span>Last modified: {mockTemplateData.lastModified}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Eye className="w-4 h-4 mr-1" />
                  Preview
                </Button>
                <Button variant="outline" size="sm" onClick={handleCreateMenu}>
                  <Edit3 className="w-4 h-4 mr-1" />
                  Edit
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete All Confirmation Dialog */}
      {showDeleteAll && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 max-w-md w-full"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete All Images</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete all menu images? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <Button 
                variant="outline" 
                onClick={() => setShowDeleteAll(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                variant="destructive"
                onClick={() => deleteAllImagesMutation.mutate()}
                disabled={deleteAllImagesMutation.isPending}
                className="flex-1"
              >
                {deleteAllImagesMutation.isPending ? "Deleting..." : "Delete All"}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}