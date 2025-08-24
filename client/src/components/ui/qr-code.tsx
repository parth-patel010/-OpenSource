import { cn } from "@/lib/utils";

interface QRCodeProps {
  value: string;
  size?: number;
  className?: string;
}

export function QRCode({ value, size = 150, className }: QRCodeProps) {
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}`;
  
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <img
        src={qrUrl}
        alt="QR Code"
        width={size}
        height={size}
        className="border rounded-lg shadow-sm"
      />
    </div>
  );
}