import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useStore } from '../store/useStore';

export function useAuth() {
  return {
    user: useStore((state) => state.user),
    isAuthenticated: useStore((state) => state.isAuthenticated),
    isLoading: useStore((state) => state.isLoading),
    setUser: useStore((state) => state.setUser),
    logout: useStore((state) => state.logout),
    setLoading: useStore((state) => state.setLoading),
  };
}

export function initializeAuth() {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        user.getIdToken().then((token) => {
          localStorage.setItem('firebase_id_token', token);
          useStore.getState().setUser({
            uid: user.uid,
            email: user.email,
            name: user.displayName || 'User',
          });
          resolve(user);
        });
      } else {
        localStorage.removeItem('firebase_id_token');
        useStore.getState().setUser(null);
        resolve(null);
      }
    });
    return unsubscribe;
  });
}