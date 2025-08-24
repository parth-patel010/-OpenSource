import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus, ChefHat } from "lucide-react";
import ShoppingCartComponent, { type CartItem } from "@/components/shopping-cart";
import NotificationButton from "@/components/notification-button";
import StyledMenuDisplay from "@/components/styled-menu-display";
import { SubscriptionStatus } from "@/components/subscription-status";
import { menuTemplates } from "@/components/hotel-admin/menu-template-selector";

export default function HotelMenu() {
  const [match, params] = useRoute("/:hotelSlug/menu");
  const hotelSlug = params?.hotelSlug || "";
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState<{ [key: number]: string }>({});
  const [showInstructionsDialog, setShowInstructionsDialog] = useState<number | null>(null);
  


  // Fetch menu data
  const { data: menuData, isLoading, error } = useQuery({
    queryKey: [`/api/menu/${hotelSlug}`],
    enabled: !!hotelSlug,
    throwOnError: false,
  });

  // Cart management functions
  const addToCart = (menuItem: any, instructions?: string) => {
    const existingItem = cartItems.find(item => item.id === menuItem.id);
    
    if (existingItem) {
      setCartItems(cartItems.map(item => 
        item.id === menuItem.id 
          ? { ...item, quantity: item.quantity + 1, special_instructions: instructions || item.special_instructions }
          : item
      ));
    } else {
      setCartItems([...cartItems, {
        id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: 1,
        special_instructions: instructions
      }]);
    }
  };

  const updateCartItemQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      setCartItems(cartItems.filter(item => item.id !== id));
    } else {
      setCartItems(cartItems.map(item => 
        item.id === id ? { ...item, quantity } : item
      ));
    }
  };

  const removeFromCart = (id: number) => {
    setCartItems(cartItems.filter(item => item.id !== id));
  };

  const clearCart = () => {
    setCartItems([]);
    setSpecialInstructions({});
  };

  const handleAddToCartWithInstructions = (menuItem: any) => {
    const instructions = specialInstructions[menuItem.id] || "";
    addToCart(menuItem, instructions);
    setSpecialInstructions({ ...specialInstructions, [menuItem.id]: "" });
    setShowInstructionsDialog(null);
  };



  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading menu...</p>
        </div>
      </div>
    );
  }

  // Handle subscription status errors
  if (error || !menuData) {
    // Check if it's a subscription status error
    const errorResponse = (error as any)?.response?.data;
    if (errorResponse?.status === 'inactive' || errorResponse?.status === 'trial_expired') {
      return (
        <SubscriptionStatus 
          status={errorResponse.status}
          hotelName={errorResponse.hotel?.name || hotelSlug}
          trialDaysRemaining={errorResponse.trialDaysRemaining}
        />
      );
    }

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <ChefHat className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Menu Not Found</h1>
          <p className="text-gray-600">This restaurant's menu is not available at the moment.</p>
        </div>
      </div>
    );
  }

  const { hotel, categories, menuItems, hasTemplate } = menuData as any;

  // Get the hotel's template theme, default to 'classic' if not set
  const templateTheme = hotel?.template_theme || 'classic';
  let selectedTemplate = menuTemplates.find(t => t.id === templateTheme) || menuTemplates[1]; // Default to Classic
  
  // If the hotel has custom template colors, apply them
  if (hotel?.template_colors) {
    try {
      const customColors = typeof hotel.template_colors === 'string' 
        ? JSON.parse(hotel.template_colors) 
        : hotel.template_colors;
      
      selectedTemplate = {
        ...selectedTemplate,
        colors: customColors
      };
    } catch (error) {
      console.error('Error parsing template colors:', error);
    }
  }

  // Add note functionality
  const handleAddNote = (item: any) => {
    setShowInstructionsDialog(item.id);
  };

  return (
    <div className="min-h-screen">

      {hasTemplate && categories.length > 0 ? (
        <StyledMenuDisplay
          hotel={hotel}
          categories={categories}
          menuItems={menuItems}
          template={selectedTemplate}
          onAddToCart={addToCart}
          onAddNote={handleAddNote}
          cartItems={cartItems}
        />
      ) : (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center max-w-md mx-auto p-6">
            <ChefHat className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Menu Coming Soon</h1>
            <p className="text-gray-600">This restaurant is currently updating their menu. Please check back later or contact them directly.</p>
          </div>
        </div>
      )}

      {/* Shopping Cart */}
      <ShoppingCartComponent
        hotelId={hotel?.id}
        hotelName={hotel?.name}
        hotelData={hotel}
        items={cartItems}
        onUpdateQuantity={updateCartItemQuantity}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
      />

      {/* Special Instructions Dialog */}
      <Dialog open={showInstructionsDialog !== null} onOpenChange={(open) => setShowInstructionsDialog(open ? showInstructionsDialog : null)}>
        <DialogContent className="mx-4 max-w-lg">
          <DialogHeader>
            <DialogTitle>Special Instructions</DialogTitle>
            <DialogDescription>
              Add any special instructions for your order
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="instructions">Instructions (optional)</Label>
              <Textarea
                id="instructions"
                value={specialInstructions[showInstructionsDialog || 0] || ""}
                onChange={(e) => setSpecialInstructions({
                  ...specialInstructions,
                  [showInstructionsDialog || 0]: e.target.value
                })}
                placeholder="E.g., no onions, extra spicy, well done..."
                rows={3}
              />
            </div>
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setShowInstructionsDialog(null)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  const item = [...categories].flatMap(c => menuItems.filter((i: any) => i.category_id === c.id)).find(i => i.id === showInstructionsDialog);
                  if (item) handleAddToCartWithInstructions(item);
                }}
                className="flex-1"
                style={{ backgroundColor: selectedTemplate.colors.primary }}
              >
                Add to Cart
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}