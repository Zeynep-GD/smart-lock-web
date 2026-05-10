import { useState, useEffect } from 'react'; 
import { io } from 'socket.io-client';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function Dashboard() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [activeAlarms, setActiveAlarms] = useState(0);
  const [doorStatus, setDoorStatus] = useState('Kilitli'); 
  const [isDoorLoading, setIsDoorLoading] = useState(false);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await api.get('/logs?limit=1000');
        const formattedLogs = response.data.map(log => ({
          id: log.id,
          user: log.users?.display_name || `Bilinmeyen Parmak (Slot ${log.fingerprint_slot_raw})`,
          status: log.success ? 'Başarılı' : 'Hatalı',
          time: new Date(log.created_at).toLocaleTimeString('tr-TR'),
          date: new Date(log.created_at).toLocaleDateString('tr-TR')
        }));
        setLogs(formattedLogs);
      } catch (error) {
        console.error("Loglar çekilemedi", error);
      }
    };

    const fetchAlarms = async () => {
      try {
        const response = await api.get('/alarms?resolved=false');
        setActiveAlarms(response.data.length);
      } catch (error) {
        console.error("Alarmlar çekilemedi", error);
      }
    };

    fetchLogs();
    fetchAlarms();

    const socket = io('https://smart-lock-production.up.railway.app');

    socket.on('connect', () => {
      console.log("🟢 Socket.IO Bağlantısı Kuruldu: Canlı loglar dinleniyor...");
    });

    socket.on('new_access_event', (log) => {
      const newLog = {
        id: log.id,
        user: log.user_id ? 'Kayıtlı Kullanıcı' : `Bilinmeyen Parmak (Slot ${log.fingerprint_slot_raw})`,
        status: log.success ? 'Başarılı' : 'Hatalı',
        time: new Date(log.created_at).toLocaleTimeString('tr-TR'),
        date: new Date(log.created_at).toLocaleDateString('tr-TR')
      };
      setLogs((prevLogs) => [newLog, ...prevLogs]);
    });

    socket.on('new_alarm', () => {
      setActiveAlarms(prev => prev + 1);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleDoorToggle = async () => {
    setIsDoorLoading(true);
    try {
      // Eğer kapı kilitliyse 'unlock' gönder, açıksa 'lock' gönder
      const commandToSend = doorStatus === 'Kilitli' ? 'unlock' : 'lock';

      // Bahar'ın commands endpoint'ine isteği atıyoruz
      await api.post('/commands', {
        command_type: commandToSend
      });
      
      // İşlem başarılıysa ekrandaki durumu tersine çevir
      setDoorStatus(prev => prev === 'Kilitli' ? 'Açık' : 'Kilitli');
      console.log(`Kapıya ${commandToSend} komutu gönderildi.`);
      
    } catch (error) {
      console.error("Kapı kontrol hatası", error);
      alert(error.response?.data?.error || "Kapı kontrol edilemedi! Yetkiniz olmayabilir.");
    } finally {
      setIsDoorLoading(false);
    }
  };

 const exportToCSV = async () => {
    if (logs.length === 0) {
      alert("Şu anda indirilecek herhangi bir geçiş kaydı bulunmuyor.");
      return; 
    }

    try {
      const response = await api.get('/logs/export', { responseType: 'text' });
      const fixedCsvData = response.data.replace(/,/g, ';');
      const blob = new Blob(["\uFEFF", fixedCsvData], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "erisim_loglari.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("CSV İndirilemedi", error);
    }
  };

 return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg flex transition-colors duration-300">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Sistem Özeti</h2>
        </header>
        
        {/* KARTLAR */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {}
          <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-dark-surfaceVariant flex items-center justify-between transition-colors">
            <div>
              <h3 className="text-slate-500 dark:text-dark-textLight font-medium">Kapı Durumu</h3>
              <p className={`text-2xl font-bold mt-2 ${doorStatus === 'Açık' ? 'text-security-green' : 'text-slate-800 dark:text-white'}`}>
                {doorStatus === 'Açık' ? '🔓 Kapı Açık' : '🔒 Kapı Kilitli'}
              </p>
            </div>
            <button 
              onClick={handleDoorToggle}
              disabled={isDoorLoading}
              className={`px-6 py-3 rounded-xl font-bold transition-all ${
                doorStatus === 'Kilitli' 
                  ? 'bg-brand-soft hover:bg-brand text-white dark:bg-dark-primary dark:text-dark-bg dark:hover:bg-brand-soft' 
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-dark-surfaceVariant dark:text-white dark:hover:bg-slate-700'
              } disabled:opacity-50`}
            >
              {isDoorLoading ? 'İşleniyor...' : (doorStatus === 'Kilitli' ? 'Kilidi Aç' : 'Kilidi Kapat')}
            </button>
          </div>

          <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-dark-surfaceVariant transition-colors">
            <h3 className="text-slate-500 dark:text-dark-textLight font-medium">Aktif Alarmlar</h3>
            <p className={`text-3xl font-bold mt-2 ${activeAlarms > 0 ? 'text-security-red animate-pulse' : 'text-slate-800 dark:text-white'}`}>
              {activeAlarms}
            </p>
          </div>
        </div>

        {/* LOG TABLOSU */}
        <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-slate-200 dark:border-dark-surfaceVariant overflow-hidden transition-colors">
          <div className="p-6 border-b border-slate-200 dark:border-dark-surfaceVariant flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Tüm Geçiş Hareketleri </h3>
            <button 
              onClick={exportToCSV}
              className="text-sm bg-brand-action dark:bg-dark-primary/10 hover:bg-brand-soft hover:text-white dark:hover:bg-dark-primary dark:hover:text-dark-bg text-brand dark:text-dark-primary font-bold py-2 px-4 rounded-xl transition-all border border-brand/20 dark:border-dark-primary/30"
            >
              📥 CSV Olarak İndir
            </button>
          </div>
          
          {/* Kaydırılabilir Tablo Alanı */}
          <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
            <table className="w-full text-left relative">
              <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-dark-bg shadow-sm">
                <tr className="text-slate-500 dark:text-dark-textLight text-xs uppercase tracking-wider">
                  <th className="p-4 font-bold">Kullanıcı</th>
                  <th className="p-4 font-bold">Durum</th>
                  <th className="p-4 font-bold">Saat</th>
                  <th className="p-4 font-bold text-right">Tarih</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100 dark:border-dark-surfaceVariant hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                    <td className="p-4 font-bold text-slate-800 dark:text-white">{log.user}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        log.status === 'Başarılı' ? 'bg-security-greenBg text-security-green dark:bg-dark-greenBg' : 'bg-security-redBg text-security-red dark:bg-dark-redBg'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600 dark:text-dark-textLight font-medium">{log.time}</td>
                    <td className="p-4 text-slate-600 dark:text-dark-textLight font-medium text-right">{log.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;