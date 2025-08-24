import { Clock, AlertTriangle, CreditCard } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface TrialStatusBannerProps {
  status: 'active' | 'inactive' | 'pending';
  trialDaysRemaining?: number;
  hotelName: string;
}

export function TrialStatusBanner({ status, trialDaysRemaining, hotelName }: TrialStatusBannerProps) {
  if (status === 'pending' && trialDaysRemaining !== undefined) {
    return (
      <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 mb-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h3 className="font-semibold text-orange-800">
                  Free Trial Active
                </h3>
                <p className="text-sm text-orange-700">
                  {trialDaysRemaining > 0 
                    ? `${trialDaysRemaining} days remaining` 
                    : 'Trial expires today'
                  }
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                {trialDaysRemaining > 0 ? `${trialDaysRemaining} days left` : 'Expires today'}
              </Badge>
              <Button 
                size="sm" 
                className="bg-orange-600 hover:bg-orange-700 text-white"
                onClick={() => window.open('tel:+91-9876543210', '_self')}
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Purchase Subscription
              </Button>
            </div>
          </div>
          {trialDaysRemaining <= 1 && (
            <div className="mt-3 p-3 bg-orange-100 rounded-lg">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-orange-800">
                  Your free trial {trialDaysRemaining === 0 ? 'expires today' : 'expires tomorrow'}. 
                  After that you need to Purchase Subscription to continue using EatnSay Digital Menu.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  if (status === 'inactive') {
    return (
      <Card className="border-red-200 bg-gradient-to-r from-red-50 to-pink-50 mb-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-red-800">
                  Subscription Expired
                </h3>
                <p className="text-sm text-red-700">
                  Your account has been deactivated
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="destructive">
                Inactive
              </Badge>
              <Button 
                size="sm" 
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={() => window.open('tel:+91-9876543210', '_self')}
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Reactivate
              </Button>
            </div>
          </div>
          <div className="mt-3 p-3 bg-red-100 rounded-lg">
            <p className="text-sm text-red-800">
              You need to Purchase subscription to reactivate EatnSay Digital Menu. 
              Contact support to restore your account.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
}