import { useState, useEffect } from 'react';
import { onAuthStateChanged } from "firebase/auth";
import { auth } from '../firebase';

interface User {
  id: string;
  email: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setAuthState({
          user: {
            id: firebaseUser.uid,
            email: firebaseUser.email || ''
          },
          loading: false
        });
      } else {
        setAuthState({
          user: null,
          loading: false
        });
      }
    });

    return () => unsubscribe();
  }, []);

  return {
    user: authState.user,
    loading: authState.loading
  };
};
