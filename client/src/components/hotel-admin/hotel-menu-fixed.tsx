import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  ImageIcon, 
  FileText, 
  Upload, 
  X, 
  Trash2, 
  ExternalLink,
  Settings,
  Eye,
  Plus,
  AlertCircle
} from "lucide-react";

interface HotelMenuProps {
  hotelName: string;
  onNavigateToTemplate: () => void;
}

interface MenuImage {
  id: number;
  hotel_id: number;
  image_url: string;
  image_name: string;
  file_size: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export default function HotelMenu({ hotelName, onNavigateToTemplate }: HotelMenuProps) {
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [showDeleteAll, setShowDeleteAll] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch existing menu images
  const { data: existingImages = [], isLoading: imagesLoading } = useQuery<MenuImage[]>({
    queryKey: ['/api/hotel/menu-images'],
  });

  // Fetch template data to check if template exists
  const { data: templateData } = useQuery({
    queryKey: ['/api/hotel/categories'],
  });

  const hasTemplate = templateData && Array.isArray(templateData) && templateData.length > 0;
  const hasImages = existingImages.length > 0;

  // Upload image mutation
  const uploadImageMutation = useMutation({
    mutationFn: async (imageData: any) => {
      const response = await apiRequest("/api/hotel/menu-images", "POST", imageData);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/menu-images'] });
      setUploadedImages([]);
      toast({
        title: "Images Uploaded",
        description: "Menu images have been uploaded successfully."
      });
    }
  });

  // Delete image mutation
  const deleteImageMutation = useMutation({
    mutationFn: async (imageId: number) => {
      return apiRequest(`/api/hotel/menu-images/${imageId}`, "DELETE");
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
      return apiRequest("/api/hotel/menu-images", "DELETE");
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

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    if (files.length === 0) return;

    // Check for valid file types
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    const invalidFiles = files.filter(file => !validTypes.includes(file.type));
    
    if (invalidFiles.length > 0) {
      toast({
        title: "Invalid File Type",
        description: "Please upload only JPEG, PNG, or GIF images.",
        variant: "destructive"
      });
      return;
    }

    // Check for file size (max 5MB per file)
    const oversizedFiles = files.filter(file => file.size > 5 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      toast({
        title: "File Too Large",
        description: "Each image must be less than 5MB.",
        variant: "destructive"
      });
      return;
    }

    // Check total image limit
    const totalImages = existingImages.length + uploadedImages.length + files.length;
    
    if (totalImages > 6) {
      toast({
        title: "Upload Limit Exceeded",
        description: `Maximum 6 images allowed. You can upload ${6 - existingImages.length - uploadedImages.length} more images.`,
        variant: "destructive"
      });
      return;
    }
    
    setUploadedImages([...uploadedImages, ...files]);
  };

  const removeUploadedImage = (index: number) => {
    setUploadedImages(uploadedImages.filter((_, i) => i !== index));
  };

  const handleSaveImages = async () => {
    if (uploadedImages.length === 0) {
      toast({
        title: "No Images to Save",
        description: "Please upload some images first.",
        variant: "destructive"
      });
      return;
    }

    // Convert images to base64 for upload
    const imagePromises = uploadedImages.map(async (file, index) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
      });
    });

    try {
      const base64Images = await Promise.all(imagePromises);
      
      // Upload images one by one
      for (let i = 0; i < base64Images.length; i++) {
        const file = uploadedImages[i];
        const base64 = base64Images[i];
        
        const imageData = {
          image_url: base64,
          image_name: file.name,
          file_size: file.size,
          sort_order: existingImages.length + i + 1
        };

        await uploadImageMutation.mutateAsync(imageData);
      }
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Failed to upload images. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleDeleteImage = (imageId: number) => {
    deleteImageMutation.mutate(imageId);
  };

  const handleDeleteAllImages = () => {
    deleteAllImagesMutation.mutate();
  };

  const handlePreview = () => {
    window.open(`/${hotelName}/menu`, '_blank');
  };

  if (imagesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Menu Management</h1>
          <p className="text-gray-600 mt-1">
            Upload menu images and manage your digital menu template
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            onClick={handlePreview}
            variant="outline"
            className="flex items-center space-x-2"
          >
            <Eye className="w-4 h-4" />
            <span>Preview Menu</span>
            <ExternalLink className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ImageIcon className="w-5 h-5 text-blue-600" />
                <span className="font-medium">Menu Images</span>
              </div>
              <Badge variant={hasImages ? "default" : "secondary"}>
                {hasImages ? "Active" : "Not Set"}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {existingImages.length} of 6 images uploaded
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-green-600" />
                <span className="font-medium">Digital Template</span>
              </div>
              <Badge variant={hasTemplate ? "default" : "secondary"}>
                {hasTemplate ? "Active" : "Not Set"}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {hasTemplate ? "Template created" : "No template yet"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Image Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="w-5 h-5" />
            <span>Upload Menu Images</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <Label htmlFor="image-upload" className="cursor-pointer">
              <div className="space-y-2">
                <p className="text-lg font-medium">Click to upload menu images</p>
                <p className="text-sm text-gray-600">
                  Maximum 6 images, up to 5MB each. JPEG, PNG, or GIF formats.
                </p>
              </div>
              <Input
                id="image-upload"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
            </Label>
          </div>

          {/* Preview uploaded images */}
          {uploadedImages.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-medium">Images to Upload</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {uploadedImages.map((file, index) => (
                  <div key={index} className="relative group">
                    <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Upload ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      onClick={() => removeUploadedImage(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <p className="text-xs text-gray-600 mt-2 truncate">
                      {file.name}
                    </p>
                  </div>
                ))}
              </div>
              <Button
                onClick={handleSaveImages}
                disabled={uploadImageMutation.isPending}
                className="w-full"
              >
                {uploadImageMutation.isPending ? "Uploading..." : "Save Images"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Current Images */}
      {existingImages.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ImageIcon className="w-5 h-5 text-blue-600" />
                <span>Current Menu Images</span>
              </div>
              <AlertDialog open={showDeleteAll} onOpenChange={setShowDeleteAll}>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete All
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete All Images</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete all menu images? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteAllImages}>
                      Delete All
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {existingImages.map((image, index) => (
                <div key={image.id} className="relative group">
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                    <img
                      src={image.image_url}
                      alt={`Menu ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    onClick={() => handleDeleteImage(image.id)}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <p className="text-xs text-gray-600 mt-2">
                    Image {index + 1}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Template Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-green-600" />
            <span>Digital Menu Template</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <FileText className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium">Menu Template</h3>
                <p className="text-sm text-gray-600">
                  {hasTemplate ? "Template is configured" : "Create your digital menu template"}
                </p>
              </div>
            </div>
            <Button
              onClick={onNavigateToTemplate}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <Settings className="w-4 h-4" />
              <span>{hasTemplate ? "Edit Template" : "Create Template"}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            <span>How It Works</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-medium text-blue-600">1</span>
              </div>
              <div>
                <h4 className="font-medium">Upload Menu Images</h4>
                <p className="text-sm text-gray-600">
                  Upload photos of your existing menu pages. Customers will see these images first.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-medium text-blue-600">2</span>
              </div>
              <div>
                <h4 className="font-medium">Create Digital Template</h4>
                <p className="text-sm text-gray-600">
                  Build a searchable digital menu with categories, items, and prices for better customer experience.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-medium text-blue-600">3</span>
              </div>
              <div>
                <h4 className="font-medium">Both Work Together</h4>
                <p className="text-sm text-gray-600">
                  Your customers can view menu images and also browse the digital template. Both options enhance their experience.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}