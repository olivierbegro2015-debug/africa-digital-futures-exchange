import { beforeEach, expect, it } from 'vitest';
import { countryLanguageOnArrival, resolveLang, selectCountryLanguage, setUiLang, syncCountryLanguage } from '@/lib/ui-lang';
beforeEach(() => localStorage.clear());
it.each(['cm','gq','rw','dj','km','sc','mu'])('never chooses a first language on direct multilingual arrival %s', code => {
  setUiLang('pt'); localStorage.setItem('edfe.langCountry','ma');
  expect(countryLanguageOnArrival(code,'pt','ma')).toBeNull();
  expect(syncCountryLanguage(code)).toBe('choice-required');
  expect(localStorage.getItem('edfe.lang')).toBe('pt');
  expect(localStorage.getItem('edfe.langCountry')).toBe('ma');
});
it('requires confirmation even when another country left a supported language selected', () => {
  setUiLang('en');localStorage.setItem('edfe.langCountry','gh');
  expect(syncCountryLanguage('cm')).toBe('choice-required');
  expect(selectCountryLanguage('cm','en')).toBe(true);
  expect(syncCountryLanguage('cm')).toBe('synced');
  expect(localStorage.getItem('edfe.langCountry')).toBe('cm');
});
it('retains French while a multilingual country has no chosen language', () => {
  expect(resolveLang(null,'/pays/rw')).toBe('fr');
  expect(resolveLang(null,'/pays/cm')).toBe('fr');
  expect(resolveLang(null,'/pays/gh')).toBe('en');
});