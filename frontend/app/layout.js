import "./globals.css";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "../lib/authContext";
import { GlobalCursorAura } from "../components/ui/CursorEffects";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-mono",
  display: "swap",
});

export const metadata = {
  title: "ResuMind AI – Resume Intelligence Platform",
  description:
    "Precision resume evaluation, structured skill verification, and role-separated hiring intelligence.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${ibmPlexMono.variable}`}>
      <body className="bg-[#F7F9FC] text-[#111827] overflow-x-hidden min-h-screen font-sans antialiased">
        <AuthProvider>
          <GlobalCursorAura />
          {children}
          <Toaster
            richColors
            position="top-right"
            toastOptions={{
              style: {
                background: "#FFFFFF",
                border: "1px solid #E2E8F5",
                color: "#111827",
                boxShadow: "0 8px 24px -4px rgba(0, 71, 255, 0.12)",
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
