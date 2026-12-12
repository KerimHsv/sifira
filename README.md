# Sifira — Borclarını Sıfıra Endir 🇦🇿

[![Live Demo](https://img.shields.io/badge/Canlı_Tətbiq-sifira.vercel.app-0F5132?style=for-the-badge)](https://sifira.vercel.app/app)
[![Pitch Deck](https://img.shields.io/badge/İnteraktiv_Pitch_Deck-sifira.vercel.app/pitch-B45309?style=for-the-badge)](https://sifira.vercel.app/pitch)
[![Next.js 15](https://img.shields.io/badge/Next.js-15.5-111315?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon_Serverless-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech/)

**Sifira** — Azərbaycanlıların bütün bank kreditlərini, 0% taksit kartlarını, kommunal ödənişlərini, dost/qohum borclarını və gündəlik xərclərini bir ekranda toplayıb **ən az faizlə sıfıra endirən** ağıllı şəxsi maliyyə və borc-azadlığı PWA platformasıdır.

![Sifira Visual](public/pitch/hero-freedom.jpg)

---

## ✨ Əsas İmkanlar

- **Günlük Xərcləmə Limiti ("Bu Gün Rahat Xərcləyə Bilərsən"):** Gəlir, kreditlər, kommunal və xərclərə görə hər gün təhlükəsiz xərcləyə biləcəyin dəqiq AZN məbləği.
- **Borc Bağlama Strategiyaları (Avalanche & Snowball):** Ən baha faizli və ya ən kiçik borcdan başlama simulyatoru + **Tam Borcsuz Olacağın Gün** gerisayımı.
- **Azərbaycan Bankçılığına Tam Uyğunluq:**
  - **Real Taksit Ay İzləyicisi:** `12 aydan 4-ü ödənilib · 8 ay qalıb` (ödəniş etdikdə avtomatik artır).
  - **17.5% ƏDV Geri Al + Bank Keşbeki Boost:** Nağdsız alış-verişdən qayıdan ƏDV və keşbeki birbaşa borc bağlamağa yönəlt.
  - **Hibrid Kart İpucu:** Birbank, TamKart, LeoBank və UCard üçün 0% güzəşt müddəti və nağd/P2P komissiya xəbərdarlığı + **Qızıl-Lombard krediti** dəstəyi.
- **Dost / Qohum Borcları (2 Tərəfli):** *"Mən borcluyam"* və *"Mənə borcludurlar"* siyahısı + 1 kliklə nəzakətli **WhatsApp xatırlatması**.
- **Kommunal & Abunəliklər:** *Azərişıq, Azəriqaz, Azərsu, MTK, Kirayə* (tam pulsuz) + USD/EUR abunəliklər (*ChatGPT, Netflix, Spotify, Adobe, Figma*).
- **4 Saniyəlik Sürətli Xərc (+ Xırda Yığım):** Bakı şablonları (*Metro, Kofe, Bolt, Wolt, m10/P2P*) + **Avto-Kart (0 ₼)** Apple Pay / Android bildiriş sinxronizasiyası.
- **Viral "Wolt & Kofe Günah Çeki" (.png):** 0 borc rəqəmi göstərən, Instagram Story / WhatsApp üçün paylaşılabilən AI şərhli çek kartı.
- **Təhlükəsizlik & Qanunvericilik:** Google OAuth 2.0, 5-qaydalı güclü şifrə, OWASP başlıqları, rate-limit, AR Qanun № 998-IIIQ (Məxfilik, Şərtlər, Geri Ödəniş) və PWA quraşdırma.

---

## 🛠️ Texnologiyalar

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Recharts, Lucide Icons
- **Backend & DB:** Next.js API Routes, Prisma ORM, Neon Serverless PostgreSQL
- **Auth & Ödəniş:** Google OAuth 2.0, Signed HttpOnly Sessions, Epoint.az & Payriff v2 Webhook inteqrasiyası
- **Deploy:** Vercel + PWA Service Worker

---

## 🚀 Canlı Linklər

- **Tətbiq:** https://sifira.vercel.app/app
- **Ana Səhifə:** https://sifira.vercel.app
- **İnteraktiv Investor Pitch Deck:** https://sifira.vercel.app/pitch

---

## 💻 Lokalda İşə Salmaq

```bash
npm install
npx prisma generate
npm run dev
```

---

**Təsisçi:** Kərim Həsənov · Bakı, Azərbaycan · `kerimhsvv@gmail.com`
