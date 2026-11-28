'use server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getStaff } from '@/lib/auth';

export type FormState = { error?: string; ok?: string };

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) return { error: 'Enter your email and password.' };
  const sb = await createClient();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { error: 'Incorrect email or password.' };
  const staff = await getStaff();
  if (!staff) {
    await sb.auth.signOut();
    return { error: 'This account does not have staff access.' };
  }
  redirect('/admin');
}

export async function signOut() {
  const sb = await createClient();
  await sb.auth.signOut();
  redirect('/admin/login');
}
