import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { 
  Building2, 
  Key,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

const hotelLoginSchema = z.object({
  phone: z.string().min(10, "Phone number is required (minimum 10 digits)"),
  password: z.string().min(1, "Password is required"),
});

type HotelLoginData = z.infer<typeof hotelLoginSchema>;

interface HotelLoginProps {
  onLoginSuccess?: (hotel: { id: number; name: string; slug: string; menu_url: string }) => void;
  redirectSlug?: string; // For direct hotel admin access
}

export default function HotelLogin({ onLoginSuccess, redirectSlug }: HotelLoginProps) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<HotelLoginData>({
    resolver: zodResolver(hotelLoginSchema),
    defaultValues: {
      phone: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: HotelLoginData) => {
      const response = await fetch("/api/hotel/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Login failed");
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Login Successful!",
        description: `Welcome back to ${data.hotel.name}`,
      });

      if (onLoginSuccess) {
        onLoginSuccess(data.hotel);
      } else {
        // Redirect to hotel admin page using the slug
        const targetSlug = redirectSlug || data.hotel.slug;
        setLocation(`/${targetSlug}/admin`);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid hotel name or password",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: HotelLoginData) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto w-16 h-16 bg-[var(--primary-blue)] rounded-full flex items-center justify-center mb-4">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              Hotel Admin Login
            </CardTitle>
            <p className="text-gray-600 mt-2">
              Sign in to manage your hotel's digital menu
            </p>
          </CardHeader>
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input 
                            placeholder="Enter your phone number"
                            className="pl-10"
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input 
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            className="pl-10 pr-10"
                            {...field} 
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  disabled={loginMutation.isPending}
                  className="w-full bg-[var(--primary-blue)] hover:bg-blue-700 h-11"
                >
                  {loginMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </form>
            </Form>



            <div className="mt-6 text-center space-y-3">
              <div className="text-gray-600">
                Don't have an account yet?{" "}
                <Button
                  variant="link"
                  onClick={() => setLocation("/register-hotel")}
                  className="text-[var(--primary-blue)] hover:text-blue-700 p-0 h-auto font-semibold"
                >
                  Register Hotel
                </Button>
              </div>
              <div>
                <Button
                  variant="ghost"
                  onClick={() => setLocation("/")}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ← Back to Main Site
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        
      </motion.div>


    </div>
  );
}