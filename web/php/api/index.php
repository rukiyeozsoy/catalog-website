<?php
declare(strict_types=1);

/*
 * Yönetim paneli ve iletişim formu için küçük API.
 * Veritabanı yok: veriler /private altında, dışarıdan okunamayan dosyalarda durur.
 * IIS 4xx gövdelerini kendi sayfasıyla değiştirebildiği için hatalar da 200 + ok:false döner.
 */

const KOK = __DIR__ . '/..';
const OZEL = KOK . '/private';
const KORUMA = "<?php http_response_code(404); exit; ?>\n";
const TONLAR = ['beyaz', 'bej', 'gri', 'siyah', 'kahve', 'kirmizi', 'yesil'];

ini_set('display_errors', '0');
error_reporting(E_ALL);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

class Hata extends Exception {}

function cevap(array $veri): never
{
    echo json_encode(['ok' => true] + $veri, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    exit;
}

function oku(string $ad, array $yoksa = []): array
{
    $yol = OZEL . "/$ad.php";
    if (!is_file($yol)) return $yoksa;
    $ham = file_get_contents($yol);
    if ($ham === false) throw new RuntimeException("$ad okunamadı");
    $json = substr($ham, strpos($ham, "\n") + 1);
    return json_decode($json, true, 64, JSON_THROW_ON_ERROR);
}

function dosyaYaz(string $yol, string $icerik): void
{
    $gecici = $yol . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (@file_put_contents($gecici, $icerik) !== strlen($icerik)) {
        @unlink($gecici);
        throw new Hata('Dosya yazılamadı. Plesk’te klasör yazma iznini ve disk alanını kontrol edin.');
    }
    // Windows'ta dosya o an okunuyorsa rename kısa süre başarısız olabilir.
    for ($i = 0; $i < 20; $i++) {
        if (@rename($gecici, $yol)) return;
        usleep(25000);
    }
    @unlink($gecici);
    throw new Hata('Dosya güncellenemedi, tekrar deneyin.');
}

function yaz(string $ad, array $veri): void
{
    dosyaYaz(OZEL . "/$ad.php", KORUMA . json_encode($veri, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR));
}

/** Oku-değiştir-yaz işlemlerini sıraya sokar. */
function kilitli(callable $is): mixed
{
    $k = @fopen(OZEL . '/kilit.lock', 'c');
    if (!$k) throw new Hata('“private” klasörüne yazılamıyor. Plesk’te yazma izni verin.');
    flock($k, LOCK_EX);
    try {
        return $is();
    } finally {
        flock($k, LOCK_UN);
        fclose($k);
    }
}

function katalog(): array
{
    return oku('katalog') ?: oku('baslangic');
}

function katalogKaydet(array $k): void
{
    if (is_file(OZEL . '/katalog.php')) @copy(OZEL . '/katalog.php', OZEL . '/katalog-yedek.php');
    yaz('katalog', $k);
    yayinla($k);
}

/** Vitrinin okuduğu, yalnızca yayındaki taşları içeren dosya. */
function yayinla(array $k): void
{
    $k['taslar'] = array_values(array_filter($k['taslar'], fn($t) => $t['aktif']));
    if (!is_dir(KOK . '/data')) @mkdir(KOK . '/data');
    dosyaYaz(KOK . '/data/katalog.json', json_encode($k, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR));
}

/** Windows'ta is_writable yanıltabildiği için gerçekten yazıp dener. */
function yazilamayanlar(): array
{
    $sonuc = [];
    foreach (['private', 'data', 'yuklenen'] as $ad) {
        $klasor = KOK . "/$ad";
        if (!is_dir($klasor)) @mkdir($klasor);
        $deneme = "$klasor/deneme-" . bin2hex(random_bytes(6)) . '.tmp';
        if (@file_put_contents($deneme, '1') !== 1) $sonuc[] = $ad;
        elseif (!@unlink($deneme)) $sonuc[] = $ad;
    }
    return $sonuc;
}

function metin(string $anahtar, int $azami, bool $zorunlu = false, string $etiket = ''): string
{
    $v = $_POST[$anahtar] ?? '';
    if (!is_string($v) || !mb_check_encoding_guvenli($v)) throw new Hata('Geçersiz veri.');
    $v = trim(str_replace("\r\n", "\n", $v));
    if ($zorunlu && $v === '') throw new Hata(($etiket ?: $anahtar) . ' boş bırakılamaz.');
    if (uzunluk($v) > $azami) throw new Hata(($etiket ?: $anahtar) . " en fazla $azami karakter olabilir.");
    return $v;
}

// mbstring eklentisi kapalı sunucularda da çalışsın.
function mb_check_encoding_guvenli(string $v): bool { return preg_match('//u', $v) === 1; }
function uzunluk(string $v): int { return (int) preg_match_all('/./us', $v); }

function slug(string $s): string
{
    $s = strtr($s, ['Ç' => 'c', 'ç' => 'c', 'Ğ' => 'g', 'ğ' => 'g', 'İ' => 'i', 'I' => 'i', 'ı' => 'i', 'Ö' => 'o', 'ö' => 'o', 'Ş' => 's', 'ş' => 's', 'Ü' => 'u', 'ü' => 'u']);
    return trim((string) preg_replace('/[^a-z0-9]+/', '-', strtolower($s)), '-');
}

/** Aynı IP'den gelen denemeleri sayar; sınır aşılınca hata verir. */
function sinirla(string $tur, int $azami, int $saniye): void
{
    kilitli(function () use ($tur, $azami, $saniye) {
        $simdi = time();
        $hepsi = array_filter(oku('sinir'), fn($x) => $x['bitis'] > $simdi);
        $anahtar = $tur . ':' . substr(hash('sha256', $_SERVER['REMOTE_ADDR'] ?? ''), 0, 16);
        $kayit = $hepsi[$anahtar] ?? ['sayi' => 0, 'bitis' => $simdi + $saniye];
        if ($kayit['sayi'] >= $azami) {
            throw new Hata('Çok fazla deneme yapıldı. ' . (int) ceil(($kayit['bitis'] - $simdi) / 60) . ' dakika sonra tekrar deneyin.');
        }
        $kayit['sayi']++;
        $hepsi[$anahtar] = $kayit;
        yaz('sinir', $hepsi);
    });
}

function sinirTemizle(string $tur): void
{
    kilitli(function () use ($tur) {
        $hepsi = oku('sinir');
        unset($hepsi[$tur . ':' . substr(hash('sha256', $_SERVER['REMOTE_ADDR'] ?? ''), 0, 16)]);
        yaz('sinir', $hepsi);
    });
}

function oturumAc(): void
{
    $guvenli = !empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off';
    // Barındırmanın oturum klasörüne bağlı kalmayalım; private dışarıya kapalıdır.
    $klasor = OZEL . '/oturum';
    if (is_dir($klasor) || @mkdir($klasor)) {
        session_save_path((string) realpath($klasor));
        ini_set('session.gc_maxlifetime', (string) (8 * 3600));
        ini_set('session.gc_probability', '1');
    }
    session_name('ozsoy_yonetim');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $guvenli, 'httponly' => true, 'samesite' => 'Strict']);
    ini_set('session.use_strict_mode', '1');
    session_start();
    // Şifre değişince eski oturumlar düşsün; 8 saat işlem yoksa kapansın.
    if (isset($_SESSION['surum'])) {
        if ($_SESSION['surum'] !== (oku('yonetici')['surum'] ?? null) || time() - ($_SESSION['son'] ?? 0) > 8 * 3600) {
            $_SESSION = [];
        } else {
            $_SESSION['son'] = time();
        }
    }
}

function girisYap(array $yonetici): void
{
    session_regenerate_id(true);
    $_SESSION = ['surum' => $yonetici['surum'], 'son' => time(), 'csrf' => bin2hex(random_bytes(24))];
}

function yoneticiKaydet(string $kullanici, string $sifre): array
{
    if (uzunluk($sifre) < 10) throw new Hata('Şifre en az 10 karakter olmalı.');
    if (strlen($sifre) > 72) throw new Hata('Şifre çok uzun.');
    $y = ['kullanici' => $kullanici, 'sifre' => password_hash($sifre, PASSWORD_DEFAULT), 'surum' => bin2hex(random_bytes(8))];
    yaz('yonetici', $y);
    return $y;
}

function gorselAl(): ?string
{
    $d = $_FILES['gorsel'] ?? null;
    if (!$d || $d['error'] === UPLOAD_ERR_NO_FILE) return null;
    if ($d['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($d['tmp_name'])) throw new Hata('Görsel yüklenemedi (kod ' . (int) $d['error'] . ').');
    if ($d['size'] > 4 * 1024 * 1024) throw new Hata('Görsel 4 MB’tan büyük olamaz.');
    $bilgi = @getimagesize($d['tmp_name']);
    $uzanti = [IMAGETYPE_WEBP => 'webp', IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png'][$bilgi[2] ?? 0] ?? null;
    if (!$uzanti || $bilgi[0] < 1 || $bilgi[0] > 4000 || $bilgi[1] > 4000) throw new Hata('Yalnızca JPG, PNG veya WebP görsel yükleyin.');
    $klasor = KOK . '/yuklenen';
    if (!is_dir($klasor)) @mkdir($klasor);
    // Ad ve uzantı sunucuda üretilir; yüklenen dosyanın adı hiç kullanılmaz.
    $ad = bin2hex(random_bytes(10)) . ".$uzanti";
    if (!@move_uploaded_file($d['tmp_name'], "$klasor/$ad")) throw new Hata('Görsel kaydedilemedi. “yuklenen” klasörüne yazma izni verin.');
    return "/yuklenen/$ad";
}

function gorselSil(string $yol, array $k): void
{
    if (!preg_match('#^/yuklenen/[0-9a-f]{20}\.(webp|jpg|png)$#', $yol)) return;
    foreach ($k['taslar'] as $t) if ($t['gorsel'] === $yol) return;
    @unlink(KOK . $yol);
}

try {
    if (!is_dir(OZEL)) throw new Hata('“private” klasörü bulunamadı.');
    $islem = is_string($_GET['islem'] ?? null) ? $_GET['islem'] : '';
    $post = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';

    // --- Herkese açık: iletişim formu (oturum açmaz) ---
    if ($islem === 'mesaj-gonder' && $post) {
        if (metin('website', 200) !== '') cevap([]); // bot tuzağı
        $m = [
            'id' => bin2hex(random_bytes(8)),
            'ad' => metin('ad', 80, true, 'Ad'),
            'iletisim' => metin('iletisim', 120, true, 'Telefon veya e-posta'),
            'mesaj' => metin('mesaj', 2000, true, 'Mesaj'),
            'tarih' => gmdate('c'),
            'okundu' => false,
        ];
        sinirla('mesaj', 5, 3600);
        kilitli(function () use ($m) {
            $hepsi = oku('mesajlar');
            array_unshift($hepsi, $m);
            yaz('mesajlar', array_slice($hepsi, 0, 1000));
        });
        cevap([]);
    }

    oturumAc();
    $girisli = isset($_SESSION['surum']);

    if ($islem === 'durum') {
        cevap(['kurulu' => (bool) oku('yonetici'), 'giris' => $girisli, 'csrf' => $_SESSION['csrf'] ?? '', 'yazilabilir' => !($kapali = yazilamayanlar()), 'yazilamayan' => $kapali]);
    }

    if ($islem === 'kurulum' && $post) {
        sinirla('kurulum', 10, 900);
        $kod = metin('kod', 60, true, 'Kurulum kodu');
        $kullanici = metin('kullanici', 40, true, 'Kullanıcı adı');
        $y = kilitli(function () use ($kod, $kullanici) {
            if (oku('yonetici')) throw new Hata('Kurulum zaten yapılmış.');
            $beklenen = oku('kurulum')['kod'] ?? '';
            if ($beklenen === '' || !hash_equals($beklenen, strtoupper($kod))) throw new Hata('Kurulum kodu hatalı.');
            katalogKaydet(katalog());
            return yoneticiKaydet($kullanici, (string) ($_POST['sifre'] ?? ''));
        });
        girisYap($y);
        cevap(['csrf' => $_SESSION['csrf']]);
    }

    if ($islem === 'giris' && $post) {
        sinirla('giris', 6, 900);
        $y = oku('yonetici');
        $sifre = is_string($_POST['sifre'] ?? null) ? $_POST['sifre'] : '';
        // Kullanıcı yanlış olsa da şifre doğrulaması çalışsın ki süreden anlaşılmasın.
        $sifreTamam = $y && password_verify($sifre, $y['sifre']);
        if (!$sifreTamam || !hash_equals($y['kullanici'], metin('kullanici', 40))) throw new Hata('Kullanıcı adı veya şifre hatalı.');
        sinirTemizle('giris');
        girisYap($y);
        cevap(['csrf' => $_SESSION['csrf']]);
    }

    // --- Buradan sonrası yalnızca yönetici ---
    if (!$girisli) {
        echo json_encode(['ok' => false, 'oturum' => false, 'hata' => 'Oturum kapandı, tekrar giriş yapın.'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($islem === 'veri') cevap(['katalog' => katalog(), 'mesajlar' => oku('mesajlar')]);

    if (!$post || !hash_equals($_SESSION['csrf'], (string) ($_SERVER['HTTP_X_CSRF'] ?? ''))) throw new Hata('Geçersiz istek. Sayfayı yenileyin.');

    switch ($islem) {
        case 'cikis':
            $_SESSION = [];
            session_destroy();
            cevap([]);

        case 'tas-kaydet':
            $id = metin('id', 120);
            $ad = metin('ad', 80, true, 'Taş adı');
            $kod = metin('kod', 20);
            $marka = metin('marka', 40, true, 'Marka');
            $ton = metin('ton', 20);
            $renk = metin('renk', 7);
            if (!in_array($ton, TONLAR, true)) throw new Hata('Geçersiz ton.');
            if (!preg_match('/^#[0-9a-f]{6}$/', $renk)) $renk = '#cccccc';
            $aktif = ($_POST['aktif'] ?? '') === '1';
            $gorsel = gorselAl();
            $tas = kilitli(function () use ($id, $ad, $kod, $marka, $ton, $renk, $aktif, $gorsel) {
                $k = katalog();
                try {
                    if (!in_array($marka, array_column($k['markalar'], 'slug'), true)) throw new Hata('Marka bulunamadı.');
                    $kimlikler = array_column($k['taslar'], 'id');
                    $eskiGorsel = '';
                    if ($id !== '') {
                        $i = array_search($id, $kimlikler, true);
                        if ($i === false) throw new Hata('Taş bulunamadı, silinmiş olabilir.');
                        $eskiGorsel = $k['taslar'][$i]['gorsel'];
                    } else {
                        if (!$gorsel) throw new Hata('Yeni taş için görsel seçin.');
                        $temel = slug("$marka $kod $ad") ?: 'tas';
                        for ($id = $temel, $n = 2; in_array($id, $kimlikler, true); $n++) $id = "$temel-$n";
                        $i = null;
                    }
                    $tas = ['id' => $id, 'marka' => $marka, 'kod' => $kod, 'ad' => $ad, 'gorsel' => $gorsel ?? $eskiGorsel, 'ton' => $ton, 'renk' => $renk, 'aktif' => $aktif];
                    if ($i === null) array_unshift($k['taslar'], $tas);
                    else $k['taslar'][$i] = $tas;
                    katalogKaydet($k);
                } catch (Throwable $h) {
                    if ($gorsel) @unlink(KOK . $gorsel);
                    throw $h;
                }
                if ($gorsel && $eskiGorsel) gorselSil($eskiGorsel, $k);
                return $tas;
            });
            cevap(['tas' => $tas]);

        case 'tas-sil':
            $id = metin('id', 120, true);
            kilitli(function () use ($id) {
                $k = katalog();
                $silinen = array_values(array_filter($k['taslar'], fn($t) => $t['id'] === $id));
                $k['taslar'] = array_values(array_filter($k['taslar'], fn($t) => $t['id'] !== $id));
                katalogKaydet($k);
                foreach ($silinen as $t) gorselSil($t['gorsel'], $k);
            });
            cevap([]);

        case 'marka-kaydet':
            $slug = metin('slug', 40);
            $ad = metin('ad', 40, true, 'Marka adı');
            $markalar = kilitli(function () use ($slug, $ad) {
                $k = katalog();
                $slugler = array_column($k['markalar'], 'slug');
                if ($slug !== '') {
                    $i = array_search($slug, $slugler, true);
                    if ($i === false) throw new Hata('Marka bulunamadı.');
                    $k['markalar'][$i]['ad'] = $ad;
                } else {
                    $yeni = slug($ad);
                    if ($yeni === '' || in_array($yeni, $slugler, true)) throw new Hata('Bu marka zaten var veya adı geçersiz.');
                    $k['markalar'][] = ['slug' => $yeni, 'ad' => $ad];
                }
                katalogKaydet($k);
                return $k['markalar'];
            });
            cevap(['markalar' => $markalar]);

        case 'marka-sil':
            $slug = metin('slug', 40, true);
            $markalar = kilitli(function () use ($slug) {
                $k = katalog();
                if (in_array($slug, array_column($k['taslar'], 'marka'), true)) throw new Hata('Bu markada taş var. Önce taşları silin veya başka markaya taşıyın.');
                $k['markalar'] = array_values(array_filter($k['markalar'], fn($m) => $m['slug'] !== $slug));
                katalogKaydet($k);
                return $k['markalar'];
            });
            cevap(['markalar' => $markalar]);

        case 'ayar-kaydet':
            $a = [
                'telefon' => metin('telefon', 30, true, 'Telefon'),
                'eposta' => metin('eposta', 120, true, 'E-posta'),
                'adres' => metin('adres', 200, true, 'Adres'),
                'instagram' => ltrim(metin('instagram', 60), '@'),
                'hakkimizda' => metin('hakkimizda', 3000, true, 'Hakkımızda'),
            ];
            if (!filter_var($a['eposta'], FILTER_VALIDATE_EMAIL)) throw new Hata('E-posta adresi geçersiz.');
            if (!preg_match('/^\+?[0-9 ()-]{10,}$/', $a['telefon'])) throw new Hata('Telefon numarası geçersiz.');
            if (!preg_match('/^[A-Za-z0-9._]*$/', $a['instagram'])) throw new Hata('Instagram için yalnızca kullanıcı adını yazın.');
            kilitli(function () use ($a) {
                $k = katalog();
                $k['ayarlar'] = $a;
                katalogKaydet($k);
            });
            cevap(['ayarlar' => $a]);

        case 'mesaj-okundu':
        case 'mesaj-sil':
            $id = metin('id', 40, true);
            $mesajlar = kilitli(function () use ($id, $islem) {
                $hepsi = oku('mesajlar');
                if ($islem === 'mesaj-sil') $hepsi = array_values(array_filter($hepsi, fn($m) => $m['id'] !== $id));
                else foreach ($hepsi as &$m) if ($m['id'] === $id) $m['okundu'] = true;
                unset($m);
                yaz('mesajlar', $hepsi);
                return $hepsi;
            });
            cevap(['mesajlar' => $mesajlar]);

        case 'sifre-degistir':
            sinirla('sifre', 6, 900);
            $y = kilitli(function () {
                $y = oku('yonetici');
                if (!password_verify((string) ($_POST['eski'] ?? ''), $y['sifre'])) throw new Hata('Mevcut şifre hatalı.');
                return yoneticiKaydet($y['kullanici'], (string) ($_POST['yeni'] ?? ''));
            });
            sinirTemizle('sifre');
            girisYap($y);
            cevap(['csrf' => $_SESSION['csrf']]);
    }
    throw new Hata('Bilinmeyen işlem.');
} catch (Hata $h) {
    echo json_encode(['ok' => false, 'hata' => $h->getMessage()], JSON_UNESCAPED_UNICODE);
} catch (Throwable $h) {
    error_log('ozsoy api: ' . $h);
    echo json_encode(['ok' => false, 'hata' => 'Beklenmeyen bir hata oluştu.'], JSON_UNESCAPED_UNICODE);
}
