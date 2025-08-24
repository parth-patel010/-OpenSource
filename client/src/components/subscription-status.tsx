import { AlertCircle, Clock, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SubscriptionStatusProps {
  status: 'inactive' | 'trial_expired' | 'pending';
  hotelName: string;
  trialDaysRemaining?: number;
}

export function SubscriptionStatus({ status, hotelName, trialDaysRemaining }: SubscriptionStatusProps) {
  if (status === 'inactive') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md mx-auto text-center border-red-200 shadow-lg">
          <CardHeader className="pb-4">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <CreditCard className="w-8 h-8 text-red-600" />
            </div>
            <CardTitle className="text-xl font-bold text-red-700">Subscription Expired</CardTitle>
            <Badge variant="destructive" className="w-fit mx-auto mt-2">
              {hotelName}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600 leading-relaxed">
              Your subscription has expired. Please contact support to reactivate your EatnSay Digital Menu and continue serving your customers.
            </p>
            <div className="space-y-2">
              <Button 
                className="w-full bg-red-600 hover:bg-red-700 text-white"
                onClick={() => window.open('tel:+91-9876543210', '_self')}
              >
                <AlertCircle className="w-4 h-4 mr-2" />
                Contact Support
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => window.open('mailto:support@earnsay.com', '_self')}
              >
                Email Support
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (status === 'trial_expired') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md mx-auto text-center border-orange-200 shadow-lg">
          <CardHeader className="pb-4">
            <div className="mx-auto w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <Clock className="w-8 h-8 text-orange-600" />
            </div>
            <CardTitle className="text-xl font-bold text-orange-700">Free Trial Expired</CardTitle>
            <Badge variant="secondary" className="w-fit mx-auto mt-2 bg-orange-100 text-orange-800">
              {hotelName}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600 leading-relaxed">
              Your Free Trial of 3 Days has expired. Please purchase subscription to continue using EatnSay Digital Menu.
            </p>
            <div className="space-y-2">
              <Button 
                className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                onClick={() => window.open('tel:+91-9876543210', '_self')}
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Purchase Subscription
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => window.open('mailto:support@earnsay.com', '_self')}
              >
                Contact Support
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}