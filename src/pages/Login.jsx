import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Fingerprint, User, Lock, Eye, EyeOff } from 'lucide-react';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false); 

  const { login } = useAuth();
  const navigate = useNavigate();

  // Sayfa yüklendiğinde açılış animasyonunu tetikle
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login(email, password);
      navigate('/dashboard'); 
    } catch (err) {
      setError('E-posta adresi veya şifre hatalı.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg flex items-center justify-center p-4 transition-colors duration-300">
      <div 
        className={`w-full max-w-md transform transition-all duration-1000 ${
          isLoaded ? 'translate-y-0 opacity-100' : '-translate-y-12 opacity-0'
        }`}
      >
        <div className="bg-white dark:bg-dark-surface rounded-[24px] shadow-xl p-8 border border-slate-100 dark:border-dark-surfaceVariant transition-colors duration-300">
          
          {/* LOGO VE BAŞLIK KISMI */}
          <div className="flex flex-col items-center mb-10">
            {}
            <div className={`p-5 rounded-full mb-4 transition-colors duration-500 ${
              error ? 'bg-security-redBg dark:bg-dark-redBg' : 'bg-brand-action dark:bg-dark-surfaceVariant'
            }`}>
              <Fingerprint 
                size={56} 
                className={`animate-pulse transition-colors duration-500 ${
                  error ? 'text-security-red' : 'text-brand dark:text-dark-primary'
                }`} 
              />
            </div>
            <h1 className="text-3xl font-extrabold tracking-wide text-slate-900 dark:text-white mb-2">
              Touch2Secure
            </h1>
            <p className="text-sm tracking-wider font-medium text-brand-soft/80 dark:text-dark-primary/70 uppercase">
              Yönetim Paneli Girişi
            </p>
          </div>

          {/* HATA MESAJI */}
          {error && (
            <div className="mb-6 p-4 bg-security-redBg dark:bg-dark-redBg text-security-red dark:text-red-400 rounded-2xl text-center text-sm font-medium animate-fade-in transition-colors duration-300">
              {error}
            </div>
          )}

          {/* GİRİŞ FORMU */}
          <form onSubmit={handleLogin} className="space-y-6">
            
            {/* E-posta Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User size={20} className="text-slate-400 dark:text-dark-textLight" />
              </div>
              <input
                type="email"
                required
                placeholder="E-posta Adresi"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                className={`w-full pl-12 pr-4 py-4 rounded-2xl border bg-slate-50 dark:bg-dark-bg text-slate-800 dark:text-white outline-none transition-all duration-300 ${
                  error 
                    ? 'border-security-red focus:ring-2 focus:ring-security-red/50' 
                    : 'border-slate-200 dark:border-dark-surfaceVariant focus:border-brand-soft focus:ring-2 focus:ring-brand-soft/20 dark:focus:ring-dark-primary/20'
                }`}
              />
            </div>

            {/* Şifre Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock size={20} className="text-slate-400 dark:text-dark-textLight" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Şifre"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                className={`w-full pl-12 pr-12 py-4 rounded-2xl border bg-slate-50 dark:bg-dark-bg text-slate-800 dark:text-white outline-none transition-all duration-300 ${
                  error 
                    ? 'border-security-red focus:ring-2 focus:ring-security-red/50' 
                    : 'border-slate-200 dark:border-dark-surfaceVariant focus:border-brand-soft focus:ring-2 focus:ring-brand-soft/20 dark:focus:ring-dark-primary/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-brand-soft dark:hover:text-dark-primary transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* GİRİŞ BUTONU */}
            <button
              type="submit"
              disabled={isLoading || !email || !password}
              className="w-full bg-brand dark:bg-dark-primary text-white dark:text-dark-bg font-bold tracking-wide py-4 rounded-2xl shadow-lg hover:shadow-brand-soft/30 hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 disabled:hover:translate-y-0 disabled:shadow-none flex justify-center items-center h-[62px]"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'GİRİŞ YAP'
              )}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}

export default Login;