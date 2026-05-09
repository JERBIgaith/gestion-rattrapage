// app/lib/auth.ts

export const login = async (email: string, password: string) => {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  // ✅ Peu importe l'erreur (mot de passe, compte non activé, etc.)
  // → on affiche toujours le même message
  if (!res.ok) {
    throw new Error('Compte introuvable');
  }

  const user = await res.json();
  localStorage.setItem('user', JSON.stringify(user));
  return user;
};

export const getCurrentUser = () => {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

export const logout = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('user');
  }
};