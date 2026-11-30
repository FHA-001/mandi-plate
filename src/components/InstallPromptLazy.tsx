'use client';
import dynamic from 'next/dynamic';

// The install pop-up only appears after ~12 seconds, so its code is downloaded after the page is ready.
const InstallPrompt = dynamic(() => import('./InstallPrompt').then((m) => m.InstallPrompt), { ssr: false });
export function InstallPromptLazy() { return <InstallPrompt />; }
