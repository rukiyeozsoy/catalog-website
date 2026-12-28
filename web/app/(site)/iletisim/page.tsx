import { sayfaMeta } from "@/lib/meta";
import { Iletisim } from "@/components/iletisim";

export const metadata = sayfaMeta("/iletisim/", "İletişim ve yol tarifi", "Özsoy Mermer telefon, WhatsApp, adres ve yol tarifi. Sultanbeyli, İstanbul.");
export default function Sayfa() { return <Iletisim />; }
