import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { 
  Settings,
  Save,
  Loader2,
  Building2,
  Mail,
  Phone,
  Globe,
  FileText,
  ExternalLink,
  Edit,
  X,
  Check,
  Calculator
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";

const hotelSettingsSchema = z.object({
  name: z.string().min(1, "Hotel name is required"),
  slug: z.string().min(1, "URL slug is required").regex(/^[a-z0-9-]+$/, "URL slug can only contain lowercase letters, numbers, and hyphens"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  website: z.string().optional().refine(val => !val || val === "" || z.string().url().safeParse(val).success, "Please enter a valid URL or leave empty"),
  description: z.string().optional(),
});

type HotelSettingsData = z.infer<typeof hotelSettingsSchema>;

export default function HotelSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [gstEnabled, setGstEnabled] = useState(false);
  const [gstPercentage, setGstPercentage] = useState(0);

  // Fetch current hotel data
  const { data: hotelData, isLoading } = useQuery({
    queryKey: ["/api/hotel/me"],
  });

  const form = useForm<HotelSettingsData>({
    resolver: zodResolver(hotelSettingsSchema),
    defaultValues: {
      name: "",
      slug: "",
      email: "",
      phone: "",
      website: "",
      description: "",
    },
  });

  // Update form when hotel data loads
  useEffect(() => {
    if (hotelData) {
      console.log('Hotel data received in settings:', hotelData);
      // Extract the main slug part (before the unique ID)
      const slugParts = (hotelData as any).slug?.split('--') || [];
      const mainSlug = slugParts[0] || '';
      
      form.reset({
        name: (hotelData as any).name || "",
        slug: mainSlug,
        email: (hotelData as any).email || "",
        phone: (hotelData as any).phone || "",
        website: (hotelData as any).website || "",
        description: (hotelData as any).description || "",
      });
      
      // Update GST settings
      setGstEnabled((hotelData as any).gst_enabled || false);
      setGstPercentage((hotelData as any).gst_percentage || 0);
    }
  }, [hotelData, form]);

  const updateHotelMutation = useMutation({
    mutationFn: async (data: HotelSettingsData) => {
      const response = await apiRequest("/api/hotel/update-settings", "PATCH", data);
      return response;
    },
    onSuccess: (data) => {
      toast({
        title: "Settings Updated",
        description: "Your hotel settings have been updated successfully.",
      });
      
      // Update the cache with new data
      queryClient.setQueryData(["/api/hotel/me"], (data as any).hotel);
      queryClient.invalidateQueries({ queryKey: ["/api/hotel/me"] });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update hotel settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateGstMutation = useMutation({
    mutationFn: async (data: { gst_enabled: boolean; gst_percentage?: number }) => {
      const response = await apiRequest("/api/hotel/update-gst", "PATCH", data);
      return response;
    },
    onSuccess: (data) => {
      toast({
        title: "GST Settings Updated",
        description: "Your GST settings have been updated successfully.",
      });
      
      // Update the cache with new data
      queryClient.setQueryData(["/api/hotel/me"], (data as any).hotel);
      queryClient.invalidateQueries({ queryKey: ["/api/hotel/me"] });
    },
    onError: (error: any) => {
      toast({
        title: "GST Update Failed",
        description: error.message || "Failed to update GST settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: HotelSettingsData) => {
    updateHotelMutation.mutate(data);
    setEditingSection(null);
  };

  const handleGstToggle = (enabled: boolean) => {
    setGstEnabled(enabled);
    if (!enabled) {
      setGstPercentage(0);
      updateGstMutation.mutate({ gst_enabled: false, gst_percentage: 0 });
    }
  };

  const handleGstPercentageChange = (percentage: number) => {
    setGstPercentage(percentage);
  };

  const handleGstSave = () => {
    if (gstEnabled && (gstPercentage <= 0 || gstPercentage > 100)) {
      toast({
        title: "Invalid GST Percentage",
        description: "GST percentage must be between 1% and 100%",
        variant: "destructive",
      });
      return;
    }
    updateGstMutation.mutate({ gst_enabled: gstEnabled, gst_percentage: gstPercentage });
  };

  const watchedSlug = form.watch("slug");
  const currentFullSlug = (hotelData as any)?.slug || '';
  const uniqueId = currentFullSlug.split('--')[1] || '';
  const previewUrl = `${window.location.origin}/${watchedSlug}${uniqueId ? `--${uniqueId}` : ''}/menu`;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Settings className="w-6 h-6 text-gray-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Hotel Settings</h2>
          <p className="text-gray-600">Manage your hotel information and preferences</p>
        </div>
      </div>

      {/* Settings Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-gray-50 border-b">
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="w-5 h-5" />
              <span>Hotel Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
                    {editingSection !== 'basic' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingSection('basic')}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                    )}
                  </div>
                  
                  {editingSection === 'basic' ? (
                    <>
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Hotel Name *</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input className="pl-10" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="slug"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Menu URL Slug *</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input 
                                  className="pl-10" 
                                  {...field}
                                  onChange={(e) => {
                                    const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');
                                    field.onChange(value);
                                  }}
                                />
                              </div>
                            </FormControl>
                            <p className="text-xs text-gray-500 mt-1">
                              This will be part of your menu URL. Only lowercase letters, numbers, and hyphens allowed.
                            </p>
                            {watchedSlug && (
                              <div className="mt-2 p-2 bg-blue-50 rounded border">
                                <p className="text-sm text-gray-600">Preview URL:</p>
                                <div className="flex items-center space-x-2">
                                  <code className="text-sm bg-white px-2 py-1 rounded border">
                                    {previewUrl}
                                  </code>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => window.open(previewUrl, '_blank')}
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Hotel Description</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <FileText className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                                <Textarea 
                                  className="pl-10 min-h-[100px]" 
                                  {...field} 
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          disabled={updateHotelMutation.isPending}
                          className="bg-blue-600 hover:bg-blue-700"
                          size="sm"
                        >
                          {updateHotelMutation.isPending ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Save
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingSection(null)}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm text-gray-600">Hotel Name</p>
                        <p className="font-medium">{(hotelData as any)?.name || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">URL Slug</p>
                        <p className="font-medium">{((hotelData as any)?.slug?.split('--')[0]) || '-'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Description</p>
                        <p className="font-medium">{(hotelData as any)?.description || 'Not set'}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Contact Information */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Contact Information</h3>
                    {editingSection !== 'contact' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingSection('contact')}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                    )}
                  </div>
                  
                  {editingSection === 'contact' ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email Address *</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                  <Input className="pl-10" {...field} />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number *</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                  <Input 
                                    className="pl-10" 
                                    maxLength={10}
                                    onInput={(e) => {
                                      const target = e.target as HTMLInputElement;
                                      target.value = target.value.replace(/\D/g, '');
                                    }}
                                    {...field} 
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="website"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Website (Optional)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input className="pl-10" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          disabled={updateHotelMutation.isPending}
                          className="bg-blue-600 hover:bg-blue-700"
                          size="sm"
                        >
                          {updateHotelMutation.isPending ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Save
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingSection(null)}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Email Address</p>
                          <p className="font-medium">{(hotelData as any)?.email || 'Not set'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Phone Number</p>
                          <p className="font-medium">{(hotelData as any)?.phone || 'Not set'}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Website</p>
                        <p className="font-medium">{(hotelData as any)?.website || 'Not set'}</p>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* GST Settings */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-green-50 to-gray-50 border-b">
            <CardTitle className="flex items-center space-x-2">
              <Calculator className="w-5 h-5" />
              <span>GST Settings</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-gray-900">Enable GST</h3>
                  <p className="text-sm text-gray-600">
                    Turn on GST to automatically add tax to menu prices and generate GST invoices
                  </p>
                </div>
                <Switch
                  checked={gstEnabled}
                  onCheckedChange={handleGstToggle}
                  disabled={updateGstMutation.isPending}
                />
              </div>

              {gstEnabled && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <label htmlFor="gst-percentage" className="text-sm font-medium text-gray-700">
                      GST Percentage *
                    </label>
                    <div className="flex items-center space-x-2">
                      <Input
                        id="gst-percentage"
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={gstPercentage}
                        onChange={(e) => handleGstPercentageChange(parseFloat(e.target.value) || 0)}
                        placeholder="Enter GST percentage"
                        className="max-w-32"
                      />
                      <span className="text-sm text-gray-500">%</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Common GST rates: 5%, 12%, 18%, 28%
                    </p>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-900 mb-2">How GST Works:</h4>
                    <ul className="text-xs text-blue-800 space-y-1">
                      <li>• GST will be automatically added to all menu item prices</li>
                      <li>• Bills will show item price + GST amount separately</li>
                      <li>• Final total will include GST amount</li>
                      <li>• Example: ₹100 item + {gstPercentage}% GST = ₹{(100 + (100 * gstPercentage / 100)).toFixed(2)} total</li>
                    </ul>
                  </div>

                  <Button
                    onClick={handleGstSave}
                    disabled={updateGstMutation.isPending || (gstEnabled && (gstPercentage <= 0 || gstPercentage > 100))}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {updateGstMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving GST Settings...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save GST Settings
                      </>
                    )}
                  </Button>
                </motion.div>
              )}

              {!gstEnabled && (
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500">
                    GST is currently disabled. Enable it to add tax calculations to your menu.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}