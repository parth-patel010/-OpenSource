import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import Admin from "@/pages/admin";
import HotelAdmin from "@/pages/hotel-admin";
import HotelMenu from "@/pages/hotel-menu";
import HotelLogin from "@/components/hotel-admin/hotel-login";
import RegisterHotel from "@/components/register-hotel";
import NotFound from "@/pages/not-found";
import TermsConditions from "@/pages/terms-conditions";
import PrivacyPolicy from "@/pages/privacy-policy";
import CookiePolicy from "@/pages/cookie-policy";
import HelpCenter from "@/pages/help-center";
import ContactUs from "@/pages/contact-us";
import About from "@/pages/about";
import Blog from "@/pages/blog";
import API from "@/pages/api";
import Status from "@/pages/status";
import Documentation from "@/pages/documentation";
import QuickStart from "@/pages/docs/quick-start";
import MenuManagement from "@/pages/docs/menu-management";
import OrderManagement from "@/pages/docs/order-management";
import Customization from "@/pages/docs/customization";
import ApiIntegration from "@/pages/docs/api-integration";
import SecurityPrivacy from "@/pages/docs/security-privacy";

function HotelLoginPage() {
  return <HotelLogin />;
}

function RegisterHotelPage() {
  return <RegisterHotel />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admin2025" component={Admin} />
      <Route path="/hotel-admin" component={HotelAdmin} />
      <Route path="/hotel-login" component={HotelLoginPage} />
      <Route path="/register-hotel" component={RegisterHotelPage} />
      <Route path="/terms-conditions" component={TermsConditions} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/cookie-policy" component={CookiePolicy} />
      <Route path="/help-center" component={HelpCenter} />
      <Route path="/contact-us" component={ContactUs} />
      <Route path="/about" component={About} />
      <Route path="/blog" component={Blog} />
      <Route path="/api" component={API} />
      <Route path="/status" component={Status} />
      <Route path="/documentation" component={Documentation} />
      <Route path="/docs/quick-start" component={QuickStart} />
      <Route path="/docs/menu-management" component={MenuManagement} />
      <Route path="/docs/order-management" component={OrderManagement} />
      <Route path="/docs/customization" component={Customization} />
      <Route path="/docs/api-integration" component={ApiIntegration} />
      <Route path="/docs/security-privacy" component={SecurityPrivacy} />
      <Route path="/:hotelName/admin" component={HotelAdmin} />
      <Route path="/:hotelName/menu" component={HotelMenu} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
