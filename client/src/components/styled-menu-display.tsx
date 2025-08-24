import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Plus, Star, Phone, MapPin, Clock, ChevronDown, ChevronRight } from "lucide-react";
import { MenuTemplate } from "./hotel-admin/menu-template-selector";
import { OrderStatusChecker } from "./order-status-checker";
import CustomerCallStaffPopup from "./customer-call-staff-popup";
import { useState } from "react";

interface StyledMenuDisplayProps {
  hotel: any;
  categories: any[];
  menuItems: any[];
  template: MenuTemplate;
  onAddToCart?: (item: any) => void;
  onAddNote?: (item: any) => void;
  cartItems?: any[];
  isPreview?: boolean;
}

export default function StyledMenuDisplay({ 
  hotel, 
  categories, 
  menuItems, 
  template, 
  onAddToCart,
  onAddNote,
  cartItems = [],
  isPreview = false
}: StyledMenuDisplayProps) {
  // State to manage which categories are open (default all closed for better UX)
  const [openCategories, setOpenCategories] = useState<{ [key: number]: boolean }>({});
  const [isCallStaffPopupOpen, setIsCallStaffPopupOpen] = useState(false);

  const getItemQuantityInCart = (itemId: number) => {
    const cartItem = cartItems.find(item => item.id === itemId);
    return cartItem ? cartItem.quantity : 0;
  };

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

  const toggleCategory = (categoryId: number) => {
    setOpenCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  const templateStyles = {
    container: {
      backgroundColor: template.colors.background,
      minHeight: '100vh'
    },
    header: {
      background: `linear-gradient(135deg, ${template.colors.primary} 0%, ${template.colors.secondary} 100%)`,
      color: 'white'
    },
    categoryCard: {
      backgroundColor: template.colors.cardBg,
      borderColor: template.colors.accent,
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
    },
    categoryTitle: {
      color: template.colors.primary,
      borderBottomColor: template.colors.secondary
    },
    itemCard: {
      backgroundColor: template.colors.cardBg,
      borderColor: template.colors.accent,
      transition: 'all 0.2s ease'
    },
    itemName: {
      color: template.colors.text
    },
    price: {
      color: template.colors.primary,
      fontWeight: 'bold'
    },
    addButton: {
      backgroundColor: template.colors.primary,
      borderColor: template.colors.primary,
      color: 'white'
    },
    noteButton: {
      borderColor: template.colors.secondary,
      color: template.colors.secondary
    }
  };

  // Royal theme specific decorations
  const RoyalDecoration = () => (
    <div className="absolute top-0 left-0 w-full h-2">
      <div 
        className="h-full"
        style={{ 
          background: `repeating-linear-gradient(45deg, ${template.colors.secondary}, ${template.colors.secondary} 10px, ${template.colors.primary} 10px, ${template.colors.primary} 20px)`
        }}
      />
    </div>
  );

  // Funky theme specific decorations
  const FunkyDecoration = () => (
    <div className="absolute top-2 right-2">
      <div className="flex space-x-1">
        {[template.colors.primary, template.colors.secondary, template.colors.accent].map((color, i) => (
          <div 
            key={i}
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div style={templateStyles.container}>
      {/* Header */}
      <div style={templateStyles.header} className="relative overflow-hidden">
        {template.id === 'royal' && <RoyalDecoration />}
        {template.id === 'funky' && <FunkyDecoration />}
        {template.id === 'midnight' && (
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
            <div className="absolute top-4 left-4 w-8 h-8 bg-purple-500 rounded-full opacity-20 animate-pulse"></div>
            <div className="absolute top-8 right-8 w-6 h-6 bg-purple-400 rounded-full opacity-30 animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute bottom-12 left-12 w-4 h-4 bg-purple-300 rounded-full opacity-25 animate-pulse" style={{ animationDelay: '2s' }}></div>
          </div>
        )}
        {template.id === 'ocean' && (
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
            <div className="absolute top-6 left-8 w-16 h-4 bg-cyan-400 rounded-full opacity-20 animate-pulse"></div>
            <div className="absolute top-12 right-12 w-12 h-3 bg-teal-300 rounded-full opacity-30 animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute bottom-8 left-16 w-20 h-5 bg-blue-300 rounded-full opacity-25 animate-pulse" style={{ animationDelay: '2s' }}></div>
          </div>
        )}
        {template.id === 'sunset' && (
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
            <div className="absolute top-8 right-8 w-16 h-16 bg-orange-400 rounded-full opacity-20 animate-pulse"></div>
            <div className="absolute top-16 left-12 w-12 h-12 bg-pink-400 rounded-full opacity-25 animate-pulse" style={{ animationDelay: '1.5s' }}></div>
            <div className="absolute bottom-12 right-16 w-10 h-10 bg-yellow-400 rounded-full opacity-30 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          </div>
        )}
        {template.id === 'forest' && (
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
            <div className="absolute top-4 left-6 w-8 h-12 bg-green-500 rounded-full opacity-20 transform rotate-12"></div>
            <div className="absolute top-8 right-10 w-6 h-10 bg-green-400 rounded-full opacity-25 transform -rotate-12"></div>
            <div className="absolute bottom-10 left-12 w-10 h-8 bg-green-600 rounded-full opacity-30 transform rotate-45"></div>
          </div>
        )}
        
        <div className="max-w-4xl mx-auto px-4 py-8 relative z-10">
          <div className="text-center mb-6">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">{hotel.name}</h1>
            {hotel.description && (
              <p className="text-lg opacity-90 max-w-2xl mx-auto">{hotel.description}</p>
            )}
          </div>
          
          {/* Hotel Info */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 text-sm opacity-90 px-4">
            {hotel.address && (
              <div className="flex items-center space-x-2 bg-black bg-opacity-10 px-3 py-1 rounded-full">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <span className="truncate max-w-[200px]">{hotel.address}</span>
              </div>
            )}
            {hotel.phone && (
              <div className="flex items-center space-x-2 bg-black bg-opacity-10 px-3 py-1 rounded-full">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>{hotel.phone}</span>
              </div>
            )}
            <div className="flex items-center space-x-2 bg-black bg-opacity-10 px-3 py-1 rounded-full">
              <Clock className="w-4 h-4 flex-shrink-0" />
              <span>Open Now</span>
            </div>
          </div>
          
          {/* Call Staff Button */}
          {!isPreview && (
            <div className="flex justify-center mt-4">
              <Button 
                onClick={() => setIsCallStaffPopupOpen(true)}
                className="flex items-center space-x-2 px-6 py-2 rounded-full text-white font-medium shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 border-0"
                style={{ 
                  backgroundColor: template.colors.secondary,
                  border: `2px solid ${template.colors.primary}`,
                  color: 'white'
                }}
              >
                <Phone className="w-4 h-4" />
                <span>Call Staff</span>
              </Button>
            </div>
          )}
        </div>

        {/* Decorative Wave (for all themes except modern) */}
        {template.id !== 'modern' && (
          <div className="absolute bottom-0 left-0 w-full overflow-hidden">
            <svg 
              viewBox="0 0 1200 120" 
              preserveAspectRatio="none" 
              className="relative block w-full h-16"
            >
              <path 
                d="M985.66,92.83C906.67,72,823.78,31,743.84,14.19c-82.26-17.34-168.06-16.33-250.45.39-57.84,11.73-114,31.07-172,41.86A600.21,600.21,0,0,1,0,27.35V120H1200V95.8C1132.19,118.92,1055.71,111.31,985.66,92.83Z"
                fill={template.colors.background}
              />
            </svg>
          </div>
        )}
      </div>
      {/* Menu Content */}
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        {categories.map((category: any) => {
          const categoryItems = menuItems.filter((item: any) => item.category_id === category.id);
          
          if (categoryItems.length === 0) return null;
          
          const isOpen = openCategories[category.id] || false;
          const itemCount = categoryItems.length;
          
          return (
            <Collapsible 
              key={category.id}
              open={isOpen}
              onOpenChange={() => toggleCategory(category.id)}
            >
              <Card style={templateStyles.categoryCard} className="relative overflow-hidden">
                {template.id === 'funky' && <FunkyDecoration />}
                
                <CollapsibleTrigger asChild>
                  <CardHeader className="pb-4 cursor-pointer hover:bg-opacity-50 transition-all duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <CardTitle 
                          style={templateStyles.categoryTitle}
                          className="text-2xl font-bold pb-2 border-b-2 border-dashed flex items-center gap-3"
                        >
                          {category.name}
                          <Badge 
                            variant="secondary" 
                            className="text-xs"
                            style={{ 
                              backgroundColor: template.colors.accent,
                              color: template.colors.text 
                            }}
                          >
                            {itemCount} items
                          </Badge>
                        </CardTitle>
                        {category.description && (
                          <p className="text-gray-600 mt-2">{category.description}</p>
                        )}
                      </div>
                      <div className="ml-4 flex-shrink-0">
                        <ChevronRight 
                          className={`h-6 w-6 transition-all duration-500 ease-in-out transform ${isOpen ? 'rotate-90 scale-110' : 'rotate-0 scale-100'} hover:scale-125`}
                          style={{ color: template.colors.primary }}
                        />
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                
                <CollapsibleContent className="overflow-hidden transition-all duration-500 ease-in-out data-[state=closed]:animate-out data-[state=closed]:slide-out-to-top-2 data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:slide-in-from-top-2 data-[state=open]:fade-in-0">
                  <CardContent className="pt-0">
                    <div className="space-y-4">
                      {categoryItems.map((item: any, index: number) => {
                        const quantityInCart = getItemQuantityInCart(item.id);
                        
                        return (
                          <div 
                            key={item.id} 
                            style={{
                              ...templateStyles.itemCard,
                              animationDelay: `${index * 100}ms`
                            }}
                            className="p-4 rounded-lg border hover:shadow-md transition-all duration-200 relative animate-in slide-in-from-bottom-4 fade-in-0 hover:scale-[1.02] hover:shadow-lg"
                          >


                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pr-6">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <div 
                                    className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center"
                                    style={{ backgroundColor: getVegTypeIndicator(item.veg_type || 'veg').color }}
                                    title={getVegTypeIndicator(item.veg_type || 'veg').label}
                                  >
                                    <div className="w-2 h-2 rounded-full bg-white opacity-90"></div>
                                  </div>
                                  <h3 style={templateStyles.itemName} className="text-lg font-semibold">
                                    {item.name}
                                  </h3>
                                </div>
                                {item.description && (
                                  <p className="text-gray-600 text-sm leading-relaxed mb-3">
                                    {item.description}
                                  </p>
                                )}
                                
                                <div className="flex items-center justify-between sm:justify-start sm:space-x-4">
                                  <span style={templateStyles.price} className="text-xl">
                                    ₹{item.price}
                                  </span>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              {!isPreview && (
                                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 sm:items-center">
                                  {quantityInCart > 0 && (
                                    <Badge 
                                      variant="secondary"
                                      style={{ backgroundColor: template.colors.secondary, color: 'white' }}
                                      className="text-xs px-2 py-1"
                                    >
                                      {quantityInCart} in cart
                                    </Badge>
                                  )}
                                  
                                  {onAddNote && (
                                    <Button 
                                      variant="outline"
                                      size="sm"
                                      style={templateStyles.noteButton}
                                      onClick={() => onAddNote(item)}
                                      className="text-xs px-3 py-1"
                                    >
                                      Add Note
                                    </Button>
                                  )}
                                  
                                  {onAddToCart && (
                                    <Button 
                                      size="sm"
                                      style={templateStyles.addButton}
                                      onClick={() => onAddToCart(item)}
                                      className="text-xs px-3 py-1 hover:opacity-90"
                                    >
                                      <Plus className="h-3 w-3 mr-1" />
                                      Add to Cart
                                    </Button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          );
        })}

        {/* Footer */}
        <div className="text-center py-8 border-t" style={{ borderColor: template.colors.accent }}>
          <div className="flex items-center justify-center space-x-2 text-gray-500 text-sm mb-2">
            <Star className="w-4 h-4" />
            <span>Powered by EatNSay</span>
          </div>
          <p className="text-xs text-gray-400">
            Digital menu solution for modern restaurants
          </p>
        </div>
      </div>
      {/* Floating Action Buttons */}
      <OrderStatusChecker 
        template={template}
        hotelId={hotel.id}
        isPreview={isPreview}
      />
      {/* Customer Call Staff Popup */}
      {!isPreview && (
        <CustomerCallStaffPopup 
          isOpen={isCallStaffPopupOpen}
          onClose={() => setIsCallStaffPopupOpen(false)}
          hotelSlug={hotel.slug}
        />
      )}
    </div>
  );
}