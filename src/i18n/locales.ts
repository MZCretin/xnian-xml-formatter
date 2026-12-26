export const locales = {
  en: { label: 'English', hreflang: 'en' },
  'zh-hans': { label: '简体中文', hreflang: 'zh-Hans' },
  hi: { label: 'हिन्दी', hreflang: 'hi' },
  es: { label: 'Español', hreflang: 'es' },
  ar: { label: 'العربية الفصحى', hreflang: 'ar', rtl: true },
  fr: { label: 'Français', hreflang: 'fr' },
  bn: { label: 'বাংলা', hreflang: 'bn' },
  pt: { label: 'Português', hreflang: 'pt' },
  id: { label: 'Bahasa Indonesia', hreflang: 'id' },
  ur: { label: 'اردو', hreflang: 'ur', rtl: true },
  ru: { label: 'Русский', hreflang: 'ru' },
  de: { label: 'Deutsch', hreflang: 'de' },
  ja: { label: '日本語', hreflang: 'ja' },
  pcm: { label: 'Naijá', hreflang: null },
  'ar-eg': { label: 'العربية المصرية', hreflang: 'ar-EG', rtl: true },
} satisfies Record<string, { label: string; hreflang: string | null; rtl?: boolean }>;

export type Locale = keyof typeof locales;
export const localeIds = Object.keys(locales) as Locale[];
export const defaultLocale = 'en';

export const languageTag = (locale: Locale) => locales[locale].hreflang ?? locale;

/** Chinese and Japanese take no gap between two sentences; every other language takes a space. */
export const sentenceGap = (language: string) => (/^(zh|ja)\b/i.test(language) ? '' : ' ');

export const localPath = (locale: Locale, path = '/') =>
  locale === defaultLocale ? path : `/${locale}${path}`;
