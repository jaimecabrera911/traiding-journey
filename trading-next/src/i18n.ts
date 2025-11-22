import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'

if (!i18next.isInitialized) {
  i18next
    .use(initReactI18next)
    .init({
      lng: 'es',
      fallbackLng: 'es',
      interpolation: { escapeValue: false },
      returnNull: false,
      resources: {
        es: {
          translation: {
            auth: {
              login: 'Iniciar sesión',
              individual: 'Individual',
              academy: 'Academia',
              email: 'Email',
              password: 'Contraseña',
              loading: 'Cargando...',
              register: 'Crear cuenta',
              forgotPassword: '¿Olvidaste tu contraseña?',
              passwordRecovery: 'Recuperar contraseña',
              academyRole: 'Rol en academia',
              educator: 'Educador',
              student: 'Estudiante',
              academyCode: 'Código de academia',
            },
            navigation: {
              tradingJournal: 'Diario',
              plan: 'Plan',
              statistics: 'Estadísticas',
              backtesting: 'Backtesting',
              mt5: 'MT5',
            },
            tradingJournal: {
              subtitle: 'Gestiona tus operaciones y análisis',
              operations: 'Operaciones',
              balance: 'Balance',
              initialBalance: 'Saldo inicial',
              profit: 'Beneficio',
              currentBalance: 'Balance actual',
              mt5Description: 'Conecta y gestiona tu cuenta MT5',
            },
            common: {
              loading: 'Cargando...'
            }
          }
        },
        en: {
          translation: {
            auth: {
              login: 'Log in',
              individual: 'Individual',
              academy: 'Academy',
              email: 'Email',
              password: 'Password',
              loading: 'Loading...',
              register: 'Create account',
              forgotPassword: 'Forgot your password?',
              passwordRecovery: 'Recover password',
              academyRole: 'Academy role',
              educator: 'Educator',
              student: 'Student',
              academyCode: 'Academy code',
            },
            navigation: {
              tradingJournal: 'Journal',
              plan: 'Plan',
              statistics: 'Statistics',
              backtesting: 'Backtesting',
              mt5: 'MT5',
            },
            tradingJournal: {
              subtitle: 'Manage your trades and analysis',
              operations: 'Operations',
              balance: 'Balance',
              initialBalance: 'Initial balance',
              profit: 'Profit',
              currentBalance: 'Current balance',
              mt5Description: 'Connect and manage your MT5 account',
            },
            common: {
              loading: 'Loading...'
            }
          }
        }
      }
    })
}

export default i18next