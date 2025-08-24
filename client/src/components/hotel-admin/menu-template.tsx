import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Eye, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import MenuTemplateSelector, { MenuTemplate as TemplateType, menuTemplates } from "./menu-template-selector";
import StyledMenuDisplay from "../styled-menu-display";

interface MenuTemplateProps {
  hotelName: string;
  onBack: () => void;
}

type ViewMode = 'selector' | 'preview';

export default function MenuTemplate({ hotelName, onBack }: MenuTemplateProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('selector');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType | null>(null);
  const [hotelData, setHotelData] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch hotel data, categories, and menu items
  const { data: hotelSession } = useQuery({ queryKey: ['/api/hotel/me'] });
  const { data: categories = [] } = useQuery({ 
    queryKey: ['/api/hotel/categories'],
    enabled: !!hotelSession 
  });
  const { data: menuItems = [] } = useQuery({ 
    queryKey: ['/api/hotel/menu-items'],
    enabled: !!hotelSession 
  });

  useEffect(() => {
    if (hotelSession) {
      setHotelData(hotelSession);
    }
  }, [hotelSession]);

  const handleTemplateSelect = (template: TemplateType) => {
    setSelectedTemplate(template);
    setViewMode('preview');
  };

  const handleApplyTemplate = async () => {
    if (!selectedTemplate || !hotelSession) {
      console.error('Cannot apply template - missing data:', { selectedTemplate, hotelSession });
      return;
    }

    try {
      console.log('Applying template:', selectedTemplate.id);
      console.log('Template colors:', selectedTemplate.colors);
      
      const response = await apiRequest('/api/hotel/update-template', 'POST', {
        template_theme: selectedTemplate.id,
        template_colors: selectedTemplate.colors
      });

      console.log('Template update response:', response);

      toast({
        title: "Template Applied Successfully",
        description: `Your menu now uses the ${selectedTemplate.name} design.`,
      });

      // Invalidate queries to refresh data
      await queryClient.invalidateQueries({ queryKey: ['/api/hotel/me'] });
      onBack();
    } catch (error) {
      console.error('Error applying template:', error);
      
      // Check if it's an authentication error
      if (error instanceof Error && error.message.includes('401')) {
        toast({
          title: "Session Expired",
          description: "Please log in again to apply template changes.",
          variant: "destructive"
        });
        // Force redirect to login
        window.location.href = '/hotel/login';
        return;
      }
      
      toast({
        title: "Error Applying Template",
        description: "Failed to apply template. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleBackToSelector = () => {
    setViewMode('selector');
    setSelectedTemplate(null);
  };

  // Check if hotel has menu content
  const hasMenuContent = categories.length > 0 && menuItems.length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={viewMode === 'selector' ? onBack : handleBackToSelector}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{viewMode === 'selector' ? 'Back to Dashboard' : 'Back to Templates'}</span>
        </Button>
      </div>

      {viewMode === 'selector' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {!hasMenuContent ? (
            <Card className="text-center py-12">
              <CardContent>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Menu Content Yet</h3>
                <p className="text-gray-600 mb-6">
                  You need to add some menu categories and items before you can apply a design template.
                </p>
                <Button onClick={onBack} className="bg-blue-600 hover:bg-blue-700 text-white">
                  Add Menu Items First
                </Button>
              </CardContent>
            </Card>
          ) : (
            <MenuTemplateSelector
              selectedTemplate={selectedTemplate?.id || ''}
              onTemplateSelect={handleTemplateSelect}
            />
          )}
        </motion.div>
      )}

      {viewMode === 'preview' && selectedTemplate && hotelData && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          {/* Preview Header */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div 
                    className="p-3 rounded-lg"
                    style={{ backgroundColor: selectedTemplate.colors.primary, color: 'white' }}
                  >
                    {selectedTemplate.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">{selectedTemplate.name}</h3>
                    <p className="text-gray-600 text-sm">{selectedTemplate.description}</p>
                  </div>
                </div>
                <Button
                  onClick={handleApplyTemplate}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Apply This Design
                </Button>
              </CardTitle>
            </CardHeader>
          </Card>

          {/* Live Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Eye className="w-5 h-5 text-blue-600" />
                <span>Live Preview</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="border rounded-lg overflow-hidden">
                <StyledMenuDisplay
                  hotel={hotelData}
                  categories={categories}
                  menuItems={menuItems}
                  template={selectedTemplate}
                  isPreview={true}
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}