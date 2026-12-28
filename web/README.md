# Özsoy Mermer web sitesi

Next.js ile yazıldı, düz dosya olarak yayınlanır. Sunucuda Node.js veya veritabanı gerekmez.
Yönetim paneli için PHP 8.1 veya üstü yeterlidir.

- Site: `/`, `/koleksiyon/`, `/hakkimizda/`, `/iletisim/`
- Yönetim paneli: `/yonetim/` (sitede bağlantısı yoktur)

## Plesk'e yükleme

1. `npm install` ve `npm run paket` çalıştırın. `dist/ozsoy-site.zip` ve `dist/KURULUM-KODU.txt` oluşur.
2. Plesk > PHP Ayarları: PHP desteğini açın, 8.1 veya üstünü seçin.
3. Plesk > Dosya Yöneticisi > `httpdocs`: zip'i yükleyip buraya çıkarın, sonra zip'i silin.
4. Plesk > SSL/TLS: Let's Encrypt sertifikası alın, HTTP'den HTTPS'e yönlendirmeyi açın.
5. `https://alanadi/yonetim/` adresinde kurulum koduyla kullanıcı adı ve şifre belirleyin.

Panel "yazılamıyor" derse Dosya Yöneticisi'nden yalnızca `private`, `data` ve `yuklenen` klasörlerinde IIS kullanıcılarına yazma/değiştirme izni verin.

## Güncelleme

Yeni zip'i eskisinin üstüne çıkarın. Panelde yapılan değişiklikler zip'te olmayan dosyalarda durur, ezilmez:
`private/katalog.php`, `private/mesajlar.php`, `private/yonetici.php`, `data/`, `yuklenen/`.
`httpdocs` klasörünü boşaltmayın; yedek için bu dosyaları indirin.

## Şifre unutulursa

`private/yonetici.php` dosyasını Plesk'ten silin. `/yonetim/` yeniden kurulum ister; kod `private/kurulum.php` içindedir.
Taşlar ve mesajlar silinmez.

## Geliştirme

`npm run dev` siteyi açar (panel PHP istediği için bu modda çalışmaz). `npm run aktar` eski projedeki taşları yeniden aktarır.
