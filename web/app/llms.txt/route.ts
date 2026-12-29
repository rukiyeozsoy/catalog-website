import { baslangic, malzeme, SITE } from "@/lib/katalog";
import { SAATLER } from "@/lib/isletme";
import { RENKLER } from "@/lib/renk";
import { SORULAR } from "@/lib/sorular";

export const dynamic = "force-static";

/** Yapay zekâ araçları için sitenin kısa özeti (llmstxt.org). Katalogdan üretilir, elle güncellenmez. */
export function GET() {
  const { ayarlar: a, markalar, taslar } = baslangic;
  const satir = (ad: string, yol: string, not: string) => `- [${ad}](${SITE}${yol}): ${not}`;
  const metin = [
    "# Özsoy Mermer",
    "> Sultanbeyli, İstanbul’da 2004’ten beri granit ve kuvars mutfak ve banyo tezgahı yapan işletme.",
    `Sitede ${taslar.length} tezgah taşı var. Fiyat, ölçüye ve taşa göre WhatsApp veya telefonla verilir.`,
    `- Telefon ve WhatsApp: ${a.telefon}\n- E-posta: ${a.eposta}\n- Adres: ${a.adres}\n- Çalışma saatleri: ${SAATLER.map((s) => `${s.gun} ${s.saat}`).join(", ")}`,
    "## Sayfalar",
    [
      satir("Bütün taşlar", "/koleksiyon/", "Marka ve renge göre taş kataloğu"),
      satir("Tezgah rehberi", "/rehber/", "Kuvars ve granit farkı, fiyatı etkileyenler, bakım"),
      satir("Hakkımızda", "/hakkimizda/", "İşletme ve yapılan işler"),
      satir("İletişim", "/iletisim/", "Adres, yol tarifi ve mesaj formu"),
    ].join("\n"),
    "## Markalar",
    markalar.map((m) => satir(m.ad, `/koleksiyon/${m.slug}/`, `${taslar.filter((t) => t.marka === m.slug).length} ${malzeme(m.slug) ?? ""} tezgah rengi`)).join("\n"),
    "## Renkler",
    RENKLER.map((r) => satir(`${r.uzunAd} tezgah`, `/renk/${r.id}/`, `${taslar.filter((t) => t.ton === r.id).length} taş`)).join("\n"),
    "## Sık sorulanlar",
    SORULAR.map((x) => `### ${x.s}\n\n${x.c}`).join("\n\n"),
  ].join("\n\n");
  return new Response(metin + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
