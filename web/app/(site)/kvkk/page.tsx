import { baslangic, telHref } from "@/lib/katalog";
import { sayfaMeta } from "@/lib/meta";

export const metadata = sayfaMeta("/kvkk/", "KVKK aydınlatma metni", "Özsoy Mermer iletişim formunda hangi kişisel verileri aldığını, neden kullandığını ve KVKK kapsamındaki haklarınızı açıklar.");

/** Metin sitenin gerçekte yaptığını anlatır. Form alanları, saklama veya ölçüm aracı değişirse burası da güncellenmeli. */
export default function Sayfa() {
  const a = baslangic.ayarlar;
  return (
    <article className="rehber">
      <h1>KVKK aydınlatma metni</h1>
      <p className="giris">Bu metin, iletişim formunu dolduranların kişisel verilerini 6698 sayılı Kişisel Verilerin Korunması Kanunu’na (KVKK) göre nasıl kullandığımızı açıklar.</p>
      <h2>Veri sorumlusu</h2>
      <p>Özsoy Mermer, {a.adres}. Telefon: <a href={telHref(a.telefon)}>{a.telefon}</a>, e-posta: <a href={`mailto:${a.eposta}`}>{a.eposta}</a></p>
      <h2>Hangi verileri alıyoruz?</h2>
      <p>Formda yazdığınız adı, telefon numarasını veya e-posta adresini, mesajınızı ve gönderim tarihini kaydederiz. Kötüye kullanımı önlemek için IP adresinizden üretilen kısa bir kod da geçici olarak tutulur.</p>
      <h2>Neden kullanıyoruz?</h2>
      <p>Sorunuzu yanıtlamak, fiyat vermek ve isterseniz siparişinizi hazırlamak için kullanırız. Reklam mesajı göndermek için kullanmayız.</p>
      <h2>Nasıl ve hangi hukuki sebeple topluyoruz?</h2>
      <p>Veriler internet sitemizdeki form aracılığıyla elektronik ortamda toplanır. Hukuki sebep, KVKK’nın 5. maddesinin 2. fıkrasındaki “sözleşmenin kurulması veya ifasıyla doğrudan ilgili olma” (c bendi) ve “veri sorumlusunun meşru menfaati” (f bendi) hükümleridir.</p>
      <h2>Kimlerle paylaşıyoruz?</h2>
      <p>Verilerinizi satmayız. Mesajlar sitemizin barındırıldığı sunucuda saklanır, bu nedenle barındırma hizmeti sağlayıcımız teknik olarak bu verileri barındırır. Yasal zorunluluk olursa yetkili kurumlarla paylaşılır.</p>
      <p>İletişim sayfasındaki harita Google’dan yüklenir. WhatsApp bağlantısına dokunursanız görüşme WhatsApp üzerinden yürür. Bu hizmetlerde ilgili şirketlerin kendi gizlilik koşulları geçerlidir.</p>
      <h2>Ne kadar saklıyoruz?</h2>
      <p>Mesajınızı talebiniz sonuçlanana kadar saklar, gerekmediğinde sileriz. Kanunun daha uzun süre saklamayı zorunlu kıldığı bilgiler bu süre boyunca tutulur.</p>
      <h2>Haklarınız</h2>
      <p>KVKK’nın 11. maddesine göre bize başvurarak şunları isteyebilirsiniz:</p>
      <ul>
        <li>Kişisel verinizin işlenip işlenmediğini öğrenmek ve işlendiyse bilgi almak</li>
        <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenmek</li>
        <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilmek</li>
        <li>Eksik veya yanlış verinin düzeltilmesini istemek</li>
        <li>Verinin silinmesini veya yok edilmesini istemek</li>
        <li>Düzeltme ve silme işlemlerinin, verinin aktarıldığı kişilere bildirilmesini istemek</li>
        <li>Yalnızca otomatik sistemlerle yapılan analiz sonucu aleyhinize çıkan bir sonuca itiraz etmek</li>
        <li>Verinin kanuna aykırı işlenmesi nedeniyle zarara uğrarsanız zararın giderilmesini istemek</li>
      </ul>
      <p>Başvurunuzu yukarıdaki adrese yazılı olarak veya daha önce bize bildirdiğiniz e-posta adresinden gönderebilirsiniz. En geç 30 gün içinde yanıtlarız.</p>
    </article>
  );
}
