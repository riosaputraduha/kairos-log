export type Locale = 'id' | 'en' | 'es' | 'zh' | 'hi';

export const LOCALE_OPTIONS: Array<{ code: Locale; label: string; intl: string }> = [
  { code: 'id', label: 'Bahasa Indonesia', intl: 'id-ID' },
  { code: 'en', label: 'English', intl: 'en-US' },
  { code: 'es', label: 'Español', intl: 'es-ES' },
  { code: 'zh', label: '中文 (简体)', intl: 'zh-CN' },
  { code: 'hi', label: 'हिन्दी', intl: 'hi-IN' },
];