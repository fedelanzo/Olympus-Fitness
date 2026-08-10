import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { OlympusProvider } from "@/store/olympus-store";
import { Toast } from "@/components/ui/toast";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Olympus Fitness",
  description:
    "Rutinas a tu medida, seguimiento real y el acompañamiento de una entrenadora certificada.",
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${poppins.variable} h-full`}>
      <body className="min-h-full">
        <OlympusProvider>
          {children}
          <Toast />
        </OlympusProvider>
      </body>
    </html>
  );
}
