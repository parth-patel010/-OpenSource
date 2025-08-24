import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Palette, Crown, Sparkles, Zap, Coffee } from "lucide-react";

export interface MenuTemplate {
  id: string;
  name: string;
  description: string;
  theme: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    cardBg: string;
  };
  icon: React.ReactNode;
  preview: string;
}

const menuTemplates: MenuTemplate[] = [
  {
    id: "royal",
    name: "Royal Elegance",
    description: "Sophisticated gold and burgundy theme perfect for fine dining",
    theme: "royal",
    colors: {
      primary: "#8B0000", // Dark red
      secondary: "#FFD700", // Gold
      accent: "#F5F5DC", // Beige
      background: "#FFF8DC", // Cornsilk
      text: "#2C1810", // Dark brown
      cardBg: "#FFFFFF"
    },
    icon: <Crown className="w-5 h-5" />,
    preview: "Elegant • Luxurious • Fine Dining"
  },
  {
    id: "classic",
    name: "Classic Traditional",
    description: "Timeless design with warm earth tones",
    theme: "classic",
    colors: {
      primary: "#8B4513", // Saddle brown
      secondary: "#DEB887", // Burlywood
      accent: "#F4A460", // Sandy brown
      background: "#FDF5E6", // Old lace
      text: "#4A4A4A", // Dark gray
      cardBg: "#FFFFFF"
    },
    icon: <Coffee className="w-5 h-5" />,
    preview: "Traditional • Warm • Cozy"
  },
  {
    id: "modern",
    name: "Modern Minimalist",
    description: "Clean, sleek design with subtle colors",
    theme: "modern",
    colors: {
      primary: "#2C3E50", // Dark blue-gray
      secondary: "#3498DB", // Blue
      accent: "#ECF0F1", // Light gray
      background: "#FFFFFF", // White
      text: "#2C3E50", // Dark blue-gray
      cardBg: "#F8F9FA"
    },
    icon: <Sparkles className="w-5 h-5" />,
    preview: "Clean • Minimal • Contemporary"
  },
  {
    id: "funky",
    name: "Funky Fresh",
    description: "Vibrant colors and playful design for casual dining",
    theme: "funky",
    colors: {
      primary: "#E74C3C", // Red
      secondary: "#F39C12", // Orange
      accent: "#9B59B6", // Purple
      background: "#FEF9E7", // Light yellow
      text: "#2C3E50", // Dark blue-gray
      cardBg: "#FFFFFF"
    },
    icon: <Zap className="w-5 h-5" />,
    preview: "Vibrant • Fun • Casual"
  },
  {
    id: "ocean",
    name: "Ocean Breeze",
    description: "Cool blue and teal tones for a refreshing seaside feel",
    theme: "ocean",
    colors: {
      primary: "#006064", // Dark cyan
      secondary: "#00BCD4", // Cyan
      accent: "#B2EBF2", // Light cyan
      background: "#E0F2F1", // Very light cyan
      text: "#004D40", // Dark teal
      cardBg: "#FFFFFF"
    },
    icon: <Coffee className="w-5 h-5" />,
    preview: "Fresh • Cool • Seaside"
  },
  {
    id: "sunset",
    name: "Sunset Glow",
    description: "Warm oranges and pinks creating a cozy evening atmosphere",
    theme: "sunset",
    colors: {
      primary: "#D84315", // Deep orange
      secondary: "#FF9800", // Orange
      accent: "#FFE0B2", // Light orange
      background: "#FFF3E0", // Very light orange
      text: "#BF360C", // Dark orange
      cardBg: "#FFFFFF"
    },
    icon: <Sparkles className="w-5 h-5" />,
    preview: "Warm • Cozy • Evening"
  },
  {
    id: "forest",
    name: "Forest Green",
    description: "Natural green tones perfect for organic and healthy food",
    theme: "forest",
    colors: {
      primary: "#2E7D32", // Dark green
      secondary: "#4CAF50", // Green
      accent: "#C8E6C9", // Light green
      background: "#E8F5E8", // Very light green
      text: "#1B5E20", // Very dark green
      cardBg: "#FFFFFF"
    },
    icon: <Coffee className="w-5 h-5" />,
    preview: "Natural • Organic • Healthy"
  },
  {
    id: "midnight",
    name: "Midnight Dark",
    description: "Sophisticated dark theme with purple accents for nightlife venues",
    theme: "midnight",
    colors: {
      primary: "#4A148C", // Deep purple
      secondary: "#7B1FA2", // Purple
      accent: "#E1BEE7", // Light purple
      background: "#121212", // Very dark gray
      text: "#FFFFFF", // White
      cardBg: "#1E1E1E"
    },
    icon: <Crown className="w-5 h-5" />,
    preview: "Dark • Sophisticated • Nightlife"
  }
];

interface MenuTemplateSelectorProps {
  selectedTemplate: string;
  onTemplateSelect: (template: MenuTemplate) => void;
}

export default function MenuTemplateSelector({ selectedTemplate, onTemplateSelect }: MenuTemplateSelectorProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Menu Style</h2>
        <p className="text-gray-600">Select a template that matches your restaurant's personality</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {menuTemplates.map((template) => (
          <Card 
            key={template.id}
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedTemplate === template.id 
                ? 'ring-2 ring-blue-500 shadow-lg' 
                : 'hover:shadow-md'
            }`}
            onClick={() => onTemplateSelect(template)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2 text-lg">
                  <div 
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: template.colors.primary, color: 'white' }}
                  >
                    {template.icon}
                  </div>
                  <span>{template.name}</span>
                </CardTitle>
                {selectedTemplate === template.id && (
                  <Badge className="bg-blue-500 text-white">Selected</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600 text-sm">{template.description}</p>
              
              {/* Color Palette Preview */}
              <div className="flex space-x-2">
                <div 
                  className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                  style={{ backgroundColor: template.colors.primary }}
                  title="Primary Color"
                />
                <div 
                  className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                  style={{ backgroundColor: template.colors.secondary }}
                  title="Secondary Color"
                />
                <div 
                  className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                  style={{ backgroundColor: template.colors.accent }}
                  title="Accent Color"
                />
              </div>

              {/* Preview Tags */}
              <div className="flex flex-wrap gap-1">
                {template.preview.split(' • ').map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* Sample Menu Item Preview */}
              <div 
                className="p-3 rounded-lg border"
                style={{ 
                  backgroundColor: template.colors.background,
                  borderColor: template.colors.accent
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 
                      className="font-semibold text-sm"
                      style={{ color: template.colors.text }}
                    >
                      Sample Menu Item
                    </h4>
                    <p className="text-xs text-gray-500">Delicious description here</p>
                  </div>
                  <div className="text-right">
                    <span 
                      className="font-bold text-sm"
                      style={{ color: template.colors.primary }}
                    >
                      ₹99
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export { menuTemplates };