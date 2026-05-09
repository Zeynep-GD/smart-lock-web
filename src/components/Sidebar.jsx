import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Fingerprint, LayoutDashboard, Users, Settings, Sun, Moon, KeyRound, LogOut, Menu, UserCircle } from 'lucide-react';
import api from '../services/api';

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDarkMode(true);
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (newPassword !== confirmPassword) {
      return setMessage({ type: 'error', text: 'Yeni şifreler birbiriyle eşleşmiyor!' });
    }
    if (newPassword.length < 6) {
      return setMessage({ type: 'error', text: 'Yeni şifre en az 6 karakter olmalıdır.' });
    }

    setIsLoading(true);
    try {
      await api.patch('/auth/change-password', {
        old_password: oldPassword,
        new_password: newPassword
      });

      setMessage({ type: 'success', text: 'Şifreniz başarıyla güncellendi!' });
      setTimeout(() => {
        setIsModalOpen(false);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setMessage({ type: '', text: '' });
      }, 2000);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Şifre güncellenirken bir hata oluştu.' });
    } finally {
      setIsLoading(false);
    }
  };

  const menuItems = [
    { path: '/dashboard', name: 'Sistem Özeti', icon: LayoutDashboard },
    { path: '/users', name: 'Kullanıcılar', icon: Users },
  ];

  if (user?.role === 'super_admin') {
    menuItems.push({ path: '/settings', name: 'Ayarlar', icon: Settings });
  }

  return (
    <>
      <div className={`${isExpanded ? 'w-64' : 'w-20'} bg-brand dark:bg-dark-surface dark:border-r dark:border-dark-surfaceVariant flex flex-col h-screen sticky top-0 transition-all duration-300 z-20`}>
        <div className="p-4 flex items-center gap-3">
          <button onClick={() => setIsExpanded(!isExpanded)} className="text-white/70 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
            <Menu size={24} />
          </button>
          {isExpanded && (
            <h1 className="text-xl font-bold text-white flex items-center gap-2 animate-fade-in truncate">
              <Fingerprint className="text-brand-action dark:text-dark-primary flex-shrink-0" size={24} />
              Touch2Secure
            </h1>
          )}
        </div>

        <nav className="flex-1 px-3 space-y-2 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} title={!isExpanded ? item.name : ""}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-colors font-medium ${isActive ? 'bg-brand-soft text-white dark:bg-dark-primary dark:text-dark-bg shadow-md' : 'text-slate-300 hover:bg-white/10 hover:text-white dark:hover:bg-dark-surfaceVariant'} ${!isExpanded && 'justify-center'}`}
              >
                <Icon size={20} />
                {isExpanded && <span className="animate-fade-in">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 dark:border-dark-surfaceVariant space-y-1">
          <div className={`flex items-center gap-3 px-3 py-2 mb-2 bg-black/20 dark:bg-dark-surfaceVariant rounded-xl ${!isExpanded && 'justify-center'}`}>
            <UserCircle className="text-brand-action dark:text-dark-primary flex-shrink-0" size={24} />
            {isExpanded && (
              <div className="overflow-hidden animate-fade-in">
                <p className="text-sm text-white font-semibold truncate">{user?.display_name || user?.email}</p>
                <p className="text-[10px] text-brand-action/80 dark:text-dark-primary font-bold uppercase tracking-widest truncate">
                  {user?.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                </p>
              </div>
            )}
          </div>

          <button onClick={toggleTheme} title="Tema Değiştir" className={`flex items-center gap-3 px-3 py-3 w-full rounded-xl transition-colors font-medium text-slate-300 hover:bg-white/10 hover:text-white ${!isExpanded && 'justify-center'}`}>
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            {isExpanded && <span>{isDarkMode ? 'Aydınlık Mod' : 'Karanlık Mod'}</span>}
          </button>

          <button onClick={() => setIsModalOpen(true)} title="Şifre Değiştir" className={`flex items-center gap-3 px-3 py-3 w-full rounded-xl transition-colors font-medium text-slate-300 hover:bg-white/10 hover:text-white ${!isExpanded && 'justify-center'}`}>
            <KeyRound size={20} />
            {isExpanded && <span>Şifremi Değiştir</span>}
          </button>

          <button onClick={handleLogout} title="Çıkış Yap" className={`flex items-center gap-3 px-3 py-3 w-full rounded-xl transition-colors font-medium text-security-red hover:bg-security-redBg hover:text-security-red ${!isExpanded && 'justify-center'}`}>
            <LogOut size={20} />
            {isExpanded && <span>Çıkış Yap</span>}
          </button>
        </div>
      </div>

      {/* ŞİFRE DEĞİŞTİRME*/}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl w-96 shadow-2xl border dark:border-dark-surfaceVariant transition-colors duration-300">
            <h3 className="text-xl font-bold mb-4 text-slate-800 dark:text-white">Şifremi Değiştir</h3>
            {message.text && (
              <div className={`mb-4 p-3 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-security-greenBg text-security-green dark:bg-dark-greenBg' : 'bg-security-redBg text-security-red dark:bg-dark-redBg'}`}>
                {message.text}
              </div>
            )}
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-dark-textLight">Eski Şifre</label>
                <input type="password" required value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full px-4 py-2 border border-slate-300 dark:border-dark-surfaceVariant dark:bg-dark-bg dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-brand-soft" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-dark-textLight">Yeni Şifre (En az 6 karakter)</label>
                <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-4 py-2 border border-slate-300 dark:border-dark-surfaceVariant dark:bg-dark-bg dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-brand-soft" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-dark-textLight">Yeni Şifre (Tekrar)</label>
                <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-4 py-2 border border-slate-300 dark:border-dark-surfaceVariant dark:bg-dark-bg dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-brand-soft" />
              </div>
              <div className="flex space-x-3 pt-4">
                <button type="button" onClick={() => { setIsModalOpen(false); setMessage({ type: '', text: '' }); }} className="flex-1 bg-slate-100 dark:bg-dark-surfaceVariant dark:text-dark-textLight dark:hover:bg-white/10 text-slate-700 hover:bg-slate-200 py-2 rounded-lg font-medium transition-colors">İptal</button>
                <button type="submit" disabled={isLoading} className="flex-1 bg-brand-soft dark:bg-dark-primary dark:text-dark-bg text-white hover:bg-brand dark:hover:bg-brand-soft py-2 rounded-lg font-medium transition-colors disabled:opacity-50">{isLoading ? 'Kaydediliyor...' : 'Kaydet'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;