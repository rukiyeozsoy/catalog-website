export type Soru = { s: string; c: string };

/** Genel taş bilgisi. Firmaya özel süre, fiyat, garanti gibi bilgiler teyit edilmeden buraya yazılmamalı. */
export const SORULAR: Soru[] = [
  { s: "Granit mi, kuvars tezgah mı almalıyım?", c: "Az bakım istiyorsanız kuvars, doğal ve tek bir desen istiyorsanız granit uygundur. Kuvars yüzey gözeneksizdir, koruyucu istemez ve plakadan plakaya rengi çok değişmez. Granit sıcağa daha dayanıklıdır, her plakası farklıdır ve lekeye karşı zaman zaman koruyucu sürülmesi iyi olur." },
  { s: "Belenco, Çimstone, Coante ve Calisco nedir?", c: "Dördü de kuvars esaslı tezgah markasıdır. Kuvars taneleri reçine ve renklendiriciyle sıkıştırılarak plaka haline getirilir. Aralarındaki fark çoğunlukla renk, desen ve fiyattadır; bu yüzden seçimi numuneye bakarak yapmak en doğrusudur." },
  { s: "Mutfak tezgahı fiyatı neye göre değişir?", c: "Fiyatı taşın markası ve rengi, tezgahın metretülü, kalınlık ve kenar işçiliği, eviye ve ocak kesimleri, tezgah arasının da taş olup olmadığı ve montaj koşulları belirler. Ölçünüzü veya mutfağınızın fotoğrafını WhatsApp’tan gönderirseniz fiyatı buna göre konuşuruz." },
  { s: "Metretül ne demek?", c: "Metretül, tezgahın uzunluğunun metre olarak ölçüsüdür. Standart tezgah derinliği yaklaşık 60 santimetredir. Ada gibi daha derin parçalarda hesap genellikle metrekareyle yapılır." },
  { s: "Sıcak tencere kuvars tezgaha konur mu?", c: "Doğrudan koymayın, altlık kullanın. Kuvarsın içindeki reçine yüksek ısıda sararabilir veya ani ısı farkıyla taş çatlayabilir. Granit ısıya daha dayanıklıdır ama ani ısı değişimi için onda da altlık kullanmak iyi olur." },
  { s: "Taş tezgah nasıl temizlenir?", c: "Günlük temizlik için yumuşak bez, ılık su ve birkaç damla bulaşık deterjanı yeter. Çamaşır suyu, kireç çözücü, yağ sökücü ve tel sünger kullanmayın; yüzeyi matlaştırabilir. Kahve, şarap ve limon gibi lekeleri bekletmeden silin." },
  { s: "Beyaz tezgah leke tutar mı?", c: "Kuvars gözeneksiz olduğu için beyaz renkler de lekeyi içine çekmez, ama yüzeyde kalan lekenin bekletilmeden silinmesi gerekir. Mat yüzeylerde iz, parlak yüzeylere göre daha çok görünür." },
  { s: "Koyu renk tezgah küçük mutfağı daraltır mı?", c: "Koyu tezgah ışığı az yansıttığı için küçük ve az ışıklı mutfakta ağır durabilir. Açık renk dolap ve açık tezgah arasıyla dengelenirse sorun olmaz. Sitedeki 3D mutfak adasında taşı farklı dolap renkleriyle deneyebilirsiniz." },
  { s: "Tezgah arasını aynı taştan yapmak mantıklı mı?", c: "Derz olmadığı için temizliği kolaydır ve damarlı taşlarda desen duvarda da devam eder. Fayansa göre maliyeti yüksektir. Bütçe sınırlıysa yalnızca ocak arkasını taş yapmak iyi bir ara çözümdür." },
];
