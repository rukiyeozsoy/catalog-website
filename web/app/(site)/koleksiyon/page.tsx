import { sayfaMeta } from "@/lib/meta";
import { Koleksiyon } from "@/components/koleksiyon";

export const metadata = sayfaMeta("/koleksiyon/", "Mutfak tezgahı taşları ve renkleri", "Mutfak ve banyo tezgahı için kuvars ve granit taşlar. Renge ve markaya göre süzün, 3D mutfakta deneyin.");
export default function Sayfa() { return <Koleksiyon />; }
