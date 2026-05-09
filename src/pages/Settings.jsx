import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function Settings() {
  const { user } = useAuth();
  
  const [settings, setSettings] = useState({
    lockout_threshold: 5,
    unlock_duration_seconds: 5,
    alarm_enabled: "true"
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get('/settings');
        setSettings(response.data);
      } catch (error) {
        console.error("Ayarlar çekilemedi:", error);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage({ type: '', text: '' });

    try {
      await api.patch('/settings', settings);
      setMessage({ type: 'success', text: 'Ayarlar başarıyla güncellendi ve donanıma iletildi!' });
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.error || 'Yetkiniz yetersiz veya bir hata oluştu.' 
      });
    } finally {
      setIsSaving(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  return (
   <div className="min-h-screen bg-light-bg dark:bg-dark-bg flex transition-colors duration-300">
    <Sidebar />
    <main className="flex-1 p-8 overflow-y-auto text-slate-800 dark:text-white">
        <header className="mb-8">
          <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">Sistem Ayarları</h2>
          <p className="text-sm text-slate-500 dark:text-dark-textLight mt-1">Donanım ve güvenlik parametrelerini yapılandırın.</p>
        </header>

        {message.text && (
          <div className={`mb-6 p-4 rounded-lg border flex items-center animate-fade-in ${
            message.type === 'success' ? 'bg-security-greenBg border-security-green/30 text-security-green dark:bg-dark-greenBg' : 'bg-security-redBg border-security-red/30 text-security-red dark:bg-dark-redBg'
          }`}>
            <span className="text-xl mr-3">{message.type === 'success' ? '✅' : '❌'}</span>
            <p className="font-medium">{message.text}</p>
          </div>
        )}

        <div className="max-w-2xl bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-slate-200 dark:border-dark-surfaceVariant overflow-hidden transition-colors duration-300">
          <form onSubmit={handleSave} className="p-6 space-y-6">
            
            <section>
              <h3 className="text-sm font-bold text-slate-400 dark:text-dark-textLight uppercase tracking-wider mb-4">Güvenlik Parametreleri</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-white mb-2">
                    Hatalı Deneme Limiti (Lockout)
                  </label>
                  <input 
                    type="number" 
                    value={settings.lockout_threshold}
                    onChange={(e) => setSettings({...settings, lockout_threshold: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-dark-surfaceVariant dark:bg-dark-bg dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-brand-soft"
                    min="1" max="10"
                  />
                  <p className="text-xs text-slate-400 dark:text-dark-textLight mt-1">Sistem kaçıncı hatadan sonra kendini kilitlesin?</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-white mb-2">
                    Kilit Açık Kalma Süresi (Saniye)
                  </label>
                  <input 
                    type="number" 
                    value={settings.unlock_duration_seconds}
                    onChange={(e) => setSettings({...settings, unlock_duration_seconds: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-dark-surfaceVariant dark:bg-dark-bg dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-brand-soft"
                    min="1" max="60"
                  />
                  <p className="text-xs text-slate-400 dark:text-dark-textLight mt-1">Başarılı girişte kapı kaç saniye açık kalsın?</p>
                </div>
              </div>
            </section>

            <hr className="border-slate-100 dark:border-dark-surfaceVariant" />

            <section>
              <h3 className="text-sm font-bold text-slate-400 dark:text-dark-textLight uppercase tracking-wider mb-4">Alarm ve Bildirimler</h3>
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-dark-bg rounded-lg border border-slate-200 dark:border-dark-surfaceVariant">
                <div>
                  <h4 className="font-semibold text-slate-800 dark:text-white">Sistem Alarmı</h4>
                  <p className="text-xs text-slate-500 dark:text-dark-textLight">Kritik durumlarda buzzer ve mobil bildirimleri aktif eder.</p>
                </div>
                <div 
                  onClick={() => setSettings({...settings, alarm_enabled: settings.alarm_enabled === "true" ? "false" : "true"})}
                  className={`w-14 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors ${settings.alarm_enabled === "true" ? 'bg-security-green' : 'bg-slate-300 dark:bg-slate-600'}`}
                >
                  <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${settings.alarm_enabled === "true" ? 'translate-x-7' : ''}`}></div>
                </div>
              </div>
            </section>

            <div className="pt-4">
              <button 
                type="submit"
                disabled={isSaving || user?.role !== 'super_admin'}
                className="w-full bg-brand-soft dark:bg-dark-primary dark:text-dark-bg text-white font-bold py-3 rounded-lg hover:bg-brand transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Kaydediliyor...' : 'Ayarları Uygula'}
              </button>
              {user?.role !== 'super_admin' && (
                <p className="text-center text-xs text-security-red mt-2 font-medium italic">
                  * Ayarları değiştirme yetkisi sadece Super Admin'e aittir.
                </p>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Settings;