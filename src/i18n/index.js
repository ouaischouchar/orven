import fr from './fr.json';
import en from './en.json';
import ar from './ar.json';

const dictionaries = { fr, en, ar };

export function getTranslation(locale = 'fr', key, vars = {}) {
  const dict = dictionaries[locale] || fr;
  const fallback = fr;

  const resolve = (obj, path) =>
    path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);

  let value = resolve(dict, key);
  if (value === undefined) value = resolve(fallback, key);
  if (value === undefined) return key;

  if (typeof value === 'string') {
    return Object.entries(vars).reduce(
      (str, [k, v]) => str.replace(new RegExp(`{{\\s*${k}\\s*}}`, 'g'), String(v)),
      value
    );
  }
  return value;
}

export function getDirection(locale = 'fr') {
  return locale === 'ar' ? 'rtl' : 'ltr';
}
