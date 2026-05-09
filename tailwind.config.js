/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', 
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Touch2Secure Ana Renkleri (Aydınlık / Genel)
        brand: {
          DEFAULT: '#1A237E', // DeepBlue
          soft: '#3F51B5',    // SoftBlue
          action: '#E8EAF6',  // QuickActionBlue / SafeBlueContainer
        },
        // Güvenlik & Durum Renkleri
        security: {
          green: '#4CAF50',       // SecurityGreen
          greenBg: '#E8F5E9',     // SecurityGreenContainer
          red: '#D32F2F',         // ErrorRed
          redBg: '#FDECEA',       // ErrorRedContainer
          orange: '#FF9800',      // WarningOrange
          orangeBg: '#FFF3E0'     // WarningOrangeContainer
        },
        // Karanlık Mod Renkleri
        dark: {
          bg: '#0F1014',          // DarkBackground
          surface: '#18191F',     // DarkSurface
          surfaceVariant: '#23252E', // DarkSurfaceVariant
          primary: '#8C9EFF',     // DarkPrimary
          textLight: '#D1D4E3',   // DarkOnSecondaryContainer
          greenBg: '#1B2E1D',     // DarkTertiaryContainer
          redBg: '#3B1E1E'        // DarkErrorContainer
        },
        // Aydınlık Mod Arka Planı
        light: {
          bg: '#F5F5F5',          // LightGray
        }
      }
    },
  },
  plugins: [],
}