/** Sifira əlaqə və alt bölmə mətnləri. E-poçt ünvanı nümunə (placeholder) kimidir — yayımdan əvvəl öz ünvanınızla əvəzləyin. */
export const EMAIL = "kerimhsvv@gmail.com";

export const CONTACT = {
  tag: "Azərbaycan üçün 0 ₼ açıq beta",
  headline: {
    first: "Hər qəpiyi",
    lead: "borcu ",
    accent: "sıfırlamağa",
    tail: ".",
  },
  lede: "Kreditlər, taksit kartları, abunəliklər və AZN yuvarlaqlaşdırma — hamısı bir yerdə, heç bir bank şifrəsi tələb etmədən.",
  rating: { score: "0 ₼", note: "qeydiyyatsız anında başla" },
  avatars: [
    { initials: "KB", from: "#6ee7b7", to: "#059669" },
    { initials: "AB", from: "#34d399", to: "#047857" },
    { initials: "LB", from: "#a7f3d0", to: "#065f46" },
  ],
  cta: { label: "Sifira tətbiqini aç", href: "/app" },

  brand: {
    name: "Sifira",
    tagline: "Borcunu xırda pullarla sıfıra endir.",
    city: "Bakı",
    timeZone: "Asia/Baku",
  },
  columns: [
    {
      title: "Məhsul",
      links: [
        { label: "İcmal paneli", href: "/app" },
        { label: "Yuvarlaqlaşdırma", href: "#how-it-works" },
        { label: "Abunəliklər", href: "/app" },
      ],
    },
    {
      title: "İmkanlar",
      links: [
        { label: "Uçqun metodu", href: "#how-it-works" },
        { label: "CSV çıxarış", href: "/app" },
        { label: "AI Köməkçi", href: "/app" },
        { label: "Open Banking", href: "#", soon: true },
      ],
    },
    {
      title: "Məlumat",
      links: [
        { label: "Yuxarı qayıt", href: "#top", top: true },
        { label: "Təhlükəsizlik", href: "#how-it-works" },
        { label: "Əlaqə", href: `mailto:${EMAIL}` },
      ],
    },
  ],
  copyright: "© 2026 Sifira · Bakıda hazırlanıb",

  panel: { kicker: "Bizə yazın", reply: "adətən bir neçə saat ərzində" },
  postcard: {
    title: "Yeniliklərdən xəbərdar ol",
    note: "Ayda bir dəfə: yeni bank formatları, mobil tətbiq buraxılışı və borcdan qurtulma ipucları.",
    placeholder: "adiniz@mail.az",
    done: "Qeydiyyat alındı. İlk xəbərlər tezliklə gələcək.",
    invalid: "E-poçt ünvanı düzgün görünmür.",
  },
  socials: ["Instagram", "Telegram", "LinkedIn", "X"],

  /** Giant measured SVG word, one entry per line. */
  word: ["Sıfıra", "endir."],
};

export type ContactLink = {
  label: string;
  href: string;
  soon?: boolean;
  top?: boolean;
};
