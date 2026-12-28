let csrf = "";
export const csrfAyarla = (v: string) => { csrf = v; };
export class OturumHatasi extends Error {}

/** Gövde verilirse POST, verilmezse GET. Hata mesajları kullanıcıya gösterilebilir metindir. */
export async function api<T = unknown>(islem: string, govde?: FormData | Record<string, string>): Promise<T> {
  let body: FormData | undefined;
  if (govde instanceof FormData) body = govde;
  else if (govde) {
    body = new FormData();
    for (const [k, v] of Object.entries(govde)) body.append(k, v);
  }
  let v;
  try {
    const r = await fetch(`/api/index.php?islem=${islem}`, { method: body ? "POST" : "GET", body, headers: body ? { "X-CSRF": csrf } : {}, cache: "no-store" });
    v = await r.json();
  } catch {
    throw new Error("Sunucuya ulaşılamadı.");
  }
  if (v?.ok !== true) {
    if (v?.oturum === false) throw new OturumHatasi(v.hata);
    throw new Error(v?.hata ?? "Bir hata oluştu.");
  }
  return v as T;
}
