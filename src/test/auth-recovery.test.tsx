import { createElement, type ComponentType } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
const mocks=vi.hoisted(()=>({login:vi.fn(),reset:vi.fn(),signup:vi.fn(),oauth:vi.fn(),navigate:vi.fn()}));
vi.mock('@tanstack/react-router',()=>({createFileRoute:()=> (config:unknown)=>config,useNavigate:()=>mocks.navigate,redirect:()=>({})}));
vi.mock('@/lib/dom-translate',()=>({withUiTranslation:(component:unknown)=>component}));
vi.mock('@tanstack/react-query',()=>({useSuspenseQuery:()=>({data:{phoneEnabled:false}})}));
vi.mock('@/lib/auth-methods.functions',()=>({authMethodsOptions:{}}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{auth:{signInWithPassword:mocks.login,resetPasswordForEmail:mocks.reset,signUp:mocks.signup,getUser:async()=>({data:{user:null}})}}}));
vi.mock('@/integrations/lovable/index',()=>({lovable:{auth:{signInWithOAuth:mocks.oauth}}}));
import { Route } from '@/routes/auth';
beforeEach(()=>Object.values(mocks).forEach(m=>m.mockReset()));
afterEach(cleanup);
function mount(){const component=(Route as unknown as {component:ComponentType}).component;render(createElement(component));}
it('uses Google only through the managed same-origin OAuth helper',async()=>{
  mocks.oauth.mockResolvedValue({error:null,redirected:false});mount();
  fireEvent.click(screen.getByRole('button',{name:'Continuer avec Google'}));
  await waitFor(()=>expect(mocks.navigate).toHaveBeenCalledWith({to:'/espace'}));
  expect(mocks.oauth).toHaveBeenCalledWith('google',{redirect_uri:window.location.origin});
  expect(mocks.oauth).toHaveBeenCalledTimes(1);
});
it('allows an explicit second login after a network error without losing the entered credentials',async()=>{
  mocks.login.mockRejectedValueOnce(new Error('Fictitious outage')).mockResolvedValueOnce({error:null});mount();
  fireEvent.change(screen.getByLabelText('E-mail'),{target:{value:'client@example.test'}});
  fireEvent.change(screen.getByLabelText('Mot de passe'),{target:{value:'fictitious-test-password'}});
  const button=screen.getByRole('button',{name:'Se connecter'});fireEvent.click(button);
  await waitFor(()=>expect((button as HTMLButtonElement).disabled).toBe(false));fireEvent.click(button);
  await waitFor(()=>expect(mocks.navigate).toHaveBeenCalledWith({to:'/espace'}));
  expect(mocks.login).toHaveBeenCalledTimes(2);
  expect(mocks.login).toHaveBeenLastCalledWith({email:'client@example.test',password:'fictitious-test-password'});
});
it('allows password-reset retry with a public same-origin recovery route after failure',async()=>{
  mocks.reset.mockRejectedValueOnce(new Error('Fictitious outage')).mockResolvedValueOnce({error:null});mount();
  fireEvent.click(screen.getByRole('button',{name:'Mot de passe oublié'}));
  fireEvent.change(screen.getByLabelText('E-mail'),{target:{value:'client@example.test'}});
  const button=screen.getByRole('button',{name:'Envoyer le lien'});fireEvent.click(button);
  await waitFor(()=>expect((button as HTMLButtonElement).disabled).toBe(false));fireEvent.click(button);
  await waitFor(()=>expect(mocks.reset).toHaveBeenCalledTimes(2));
  expect(mocks.reset).toHaveBeenLastCalledWith('client@example.test',{redirectTo:`${window.location.origin}/reset-password`});
});