import "express-session";

declare module "express-session" {
  interface SessionData {
    admin?: {
      id: number;
      email: string;
    };
    hotel?: {
      id: number;
      name: string;
      slug: string;
    };
  }
}

declare global {
  var broadcastToHotel: (hotelId: number, notification: any) => void;
}