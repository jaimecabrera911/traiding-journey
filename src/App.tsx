import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { auth } from './firebase';
import Auth from './components/Auth';
import TradingJournal from './components/TradingJournal';
import EducatorDashboard from './components/EducatorDashboard';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isNewUser, setIsNewUser] = useState(false);
  const [userType, setUserType] = useState<'individual' | 'educator' | null>(null);

  useEffect(() => {
    console.log('App: Iniciando useEffect');
    
    // Función para cargar sesión
    
    // Escuchar cambios de autenticación
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      console.log('App: Auth state change', { firebaseUser, hasUser: !!firebaseUser });
      
      if (firebaseUser) {
        setUser({
          id: firebaseUser.uid,
          email: firebaseUser.email || ''
        });
        
        // Detectar tipo de usuario
        const storedUserType = localStorage.getItem(`user-type-${firebaseUser.uid}`);
        console.log('App: UserType desde localStorage:', storedUserType);
        setUserType(storedUserType as 'individual' | 'educator' || 'individual');
        
        // Detectar si es un nuevo usuario
        const userKey = `nagual-user-${firebaseUser.uid}`;
        const hasUsedApp = localStorage.getItem(userKey);
        if (!hasUsedApp) {
          setIsNewUser(true);
          localStorage.setItem(userKey, 'true');
        }
      } else {
        setUser(null);
        setUserType(null);
        setIsNewUser(false);
      }
      
      setLoading(false);
    });
  
    return () => unsubscribe();
  }, []);

  // Función para manejar logout
  const handleLogout = async () => {
    console.log('🔄 App: Iniciando logout...');
    try {
      console.log('🔄 App: Llamando a firebase.auth.signOut()...');
      await firebaseSignOut(auth);
      console.log('🔄 App: Logout exitoso');
      // El estado del usuario se maneja a través de onAuthStateChanged
    } catch (error) {
      console.error('❌ App: Error al cerrar sesión:', error);
    }
  };

  console.log('App: Render state', { loading, user, isNewUser, userType });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-white text-lg">Cargando...</p>
          <p className="text-gray-400 text-sm mt-2">Verificando autenticación</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  // Mostrar dashboard según el tipo de usuario
  if (userType === 'educator') {
    return <EducatorDashboard onLogout={handleLogout} />;
  }

  return <TradingJournal isNewUser={isNewUser} user={user} />;
}

export default App;