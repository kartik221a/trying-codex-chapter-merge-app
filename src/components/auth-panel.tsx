'use client';

import { auth, googleProvider } from '@/lib/firebase';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';

export function AuthPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  if (user) {
    return (
      <div className="card">
        <p className="text-sm text-white/80">Signed in as {user.email}</p>
        <button className="mt-3 rounded-xl bg-white/10 px-3 py-2" onClick={() => signOut(auth)}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="card space-y-2">
      <p className="text-sm text-white/70">Offline mode works without login.</p>
      <input className="w-full rounded-lg bg-black/30 p-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="w-full rounded-lg bg-black/30 p-2" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <div className="flex gap-2">
        <button className="rounded-lg bg-accent px-3 py-2" onClick={() => signInWithEmailAndPassword(auth, email, password)}>Login</button>
        <button className="rounded-lg bg-white/10 px-3 py-2" onClick={() => createUserWithEmailAndPassword(auth, email, password)}>Register</button>
        <button className="rounded-lg bg-white/10 px-3 py-2" onClick={() => signInWithPopup(auth, googleProvider)}>Google</button>
      </div>
    </div>
  );
}
