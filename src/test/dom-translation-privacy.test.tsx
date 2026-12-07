import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { retryUiTranslation, useDomTranslation, useTranslationIssue } from '@/lib/dom-translate';
import type { UiLang } from '@/lib/countries';
afterEach(() => { cleanup(); document.body.replaceChildren(); });
it('does not mutate user data opted out from translation', async () => {
  const protectedNode=document.createElement('p');protectedNode.setAttribute('translate','no');protectedNode.textContent='Votre';document.body.append(protectedNode);
  const publicNode=document.createElement('p');publicNode.textContent='Votre';document.body.append(publicNode);
  renderHook(() => useDomTranslation('en'));
  await waitFor(() => expect(publicNode.textContent).toBe('Your'));
  expect(protectedNode.textContent).toBe('Votre');
});
it('does not restore or rewrite a previously translated node moved into protected data', async () => {
  const publicNode=document.createElement('p');publicNode.textContent='Votre';document.body.append(publicNode);
  const hook=renderHook(({lang}:{lang:UiLang}) => useDomTranslation(lang),{ initialProps:{lang:'en' as UiLang} });
  await waitFor(() => expect(publicNode.textContent).toBe('Your'));
  const protectedNode=document.createElement('div');protectedNode.setAttribute('translate','no');document.body.append(protectedNode);protectedNode.append(publicNode);
  act(() => hook.rerender({lang:'fr'}));
  expect(publicNode.textContent).toBe('Your');
});
it('restores reference text on dictionary failure and retries without losing user input', async () => {
  const text=document.createElement('p');text.textContent='Texte de test';document.body.append(text);
  const input=document.createElement('input');input.value='Saisie du client';document.body.append(input);
  let failed=true;
  const loader=vi.fn(async (lang:UiLang) => {
    if (lang==='en' && failed) throw new Error('Simulated dictionary outage');
    return new Map([['Texte de test',lang==='ar'?'نص الاختبار':'Test text']]);
  });
  const hook=renderHook(({lang}:{lang:UiLang}) => { useDomTranslation(lang,true,loader); return useTranslationIssue(); }, {initialProps:{lang:'ar' as UiLang}});
  await waitFor(() => expect(text.textContent).toBe('نص الاختبار'));
  act(() => hook.rerender({lang:'en'}));
  await waitFor(() => expect(hook.result.current).toBe('en'));
  expect(text.textContent).toBe('Texte de test'); expect(input.value).toBe('Saisie du client');
  failed=false;act(() => retryUiTranslation());
  await waitFor(() => expect(text.textContent).toBe('Test text'));
  expect(hook.result.current).toBeNull();expect(input.value).toBe('Saisie du client');
});