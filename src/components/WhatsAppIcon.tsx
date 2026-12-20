import Image from "next/image";

export function WhatsAppIcon({
  width = 16,
  height = 16,
  className = "",
}: {
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <Image
      src="/whatsapp-icon.png"
      alt="WhatsApp"
      width={width}
      height={height}
      className={`inline-block shrink-0 object-contain ${className}`}
    />
  );
}
