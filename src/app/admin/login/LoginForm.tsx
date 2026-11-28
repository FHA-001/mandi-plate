'use client';
import { useActionState } from 'react';
import { signIn, type FormState } from './actions';
import { Notice, SubmitButton } from '@/components/admin/SubmitButton';

export function LoginForm() {
  const [state, action] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className="mt-6 space-y-4">
      <Notice state={state} />
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required className="input" /></div>
      <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required className="input" /></div>
      <SubmitButton className="btn btn-primary w-full">Sign in</SubmitButton>
    </form>
  );
}
