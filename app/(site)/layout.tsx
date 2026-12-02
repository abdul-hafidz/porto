import { LenisProvider } from "@/components/providers/LenisProvider";
import { WelcomeScreen } from "@/components/intro/WelcomeScreen";
import { INTRO_KEY } from "@/lib/intro";

// Dijalankan sebelum paint: kunjungan ulang dalam satu sesi tidak melihat kilasan welcome screen.
const introScript = `try{if(sessionStorage.getItem(${JSON.stringify(INTRO_KEY)})==="1")document.documentElement.dataset.intro="seen";else document.documentElement.style.overflow="hidden"}catch(e){}`;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <LenisProvider>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      <WelcomeScreen />
      {children}
    </LenisProvider>
  );
}
