import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { Copy, Check } from 'lucide-react';
import api from '../services/api';

function Users() {
  const { user } = useAuth();
  const [usersList, setUsersList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('user');
  const [newPhone, setNewPhone] = useState('');
  const [tempPassword, setTempPassword] = useState('');
  
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsersList(response.data);
    } catch (error) {
      console.error("Kullanıcılar çekilemedi", error);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      if (newRole === 'user') {
        await api.post('/users', { display_name: newName, phone: newPhone });
        setSuccessMessage(`${newName} eklendi. Lütfen parmak izini cihaza okutun!`);
        setIsModalOpen(false);
      } else {
        const response = await api.post('/users/create-admin', {
          display_name: newName, email: newEmail, phone: newPhone, role: newRole
        });
        setTempPassword(response.data.temporary_password);
        setSuccessMessage(`${newName} admin olarak eklendi!`);
      }
      fetchUsers();
      resetForm();
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
      alert(error.response?.data?.error || "Kullanıcı eklenirken hata oluştu");
    }
  };

  const confirmDelete = (id, name) => { setUserToDelete({ id, name }); };

  const executeDelete = async () => {
    if (userToDelete) {
      try {
        await api.delete(`/users/${userToDelete.id}`);
        setSuccessMessage(`${userToDelete.name} sistemden ve cihazdan başarıyla silindi!`);
        fetchUsers();
      } catch (error) {
        alert("Silme işlemi başarısız oldu veya yetkiniz yok.");
      } finally {
        setUserToDelete(null);
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    }
  };

  // Kopyalama Fonksiyonu
  const handleCopyPassword = () => {
    navigator.clipboard.writeText(tempPassword);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const resetForm = () => { setNewName(''); setNewEmail(''); setNewPhone(''); setNewRole('user'); };
  const closeModal = () => { setIsModalOpen(false); setTempPassword(''); setIsCopied(false); resetForm(); };

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg flex transition-colors duration-300">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">Kullanıcı Yönetimi</h2>
            <p className="text-sm text-slate-500 dark:text-dark-textLight mt-1">Sisteme kayıtlı parmak izlerini ve yöneticileri yönetin.</p>
          </div>
          
          <button onClick={() => setIsModalOpen(true)} className="bg-brand-soft dark:bg-dark-primary dark:text-dark-bg text-white hover:bg-brand px-4 py-2 rounded-lg font-medium transition-colors shadow-sm">
            + Yeni Kullanıcı Kaydet
          </button>
        </header>

        {successMessage && (
          <div className="mb-6 p-4 bg-security-greenBg text-security-green dark:bg-dark-greenBg rounded-lg border border-security-green/30 shadow-sm flex items-center animate-fade-in">
            <span className="text-2xl mr-3">✅</span>
            <p className="font-medium">{successMessage}</p>
          </div>
        )}

        <div className="bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-slate-200 dark:border-dark-surfaceVariant overflow-hidden transition-colors">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-dark-bg text-slate-500 dark:text-dark-textLight text-sm border-b border-slate-200 dark:border-dark-surfaceVariant">
                  <th className="p-4 font-medium">İsim</th>
                  <th className="p-4 font-medium">Sistem Rolü</th>
                  <th className="p-4 font-medium">İletişim</th>
                  <th className="p-4 font-medium">Sensör Slotu</th>
                  <th className="p-4 font-medium text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {usersList.length > 0 ? (
                  usersList.map((u) => (
                    <tr key={u.id} className="border-b border-slate-100 dark:border-dark-surfaceVariant hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                      <td className="p-4 font-medium text-slate-800 dark:text-white">{u.display_name}</td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          u.role === 'super_admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' : 
                          u.role === 'admin' ? 'bg-brand-action text-brand dark:bg-dark-primary/20 dark:text-dark-primary' : 'bg-slate-100 text-slate-700 dark:bg-dark-surfaceVariant dark:text-dark-textLight'
                        }`}>
                          {u.role === 'user' ? 'Kullanıcı' : u.role === 'admin' ? 'Yönetici' : 'Süper Admin'}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600 dark:text-dark-textLight">{u.email || u.phone || '-'}</td>
                      <td className="p-4 text-slate-600 dark:text-dark-textLight">
                        {u.fingerprint_slot !== null ? `Slot #${u.fingerprint_slot}` : <span className="text-security-orange dark:text-orange-400 font-medium">Cihazdan Bekleniyor</span>}
                      </td>
                      <td className="p-4 text-right">
                        {(user?.role === 'super_admin' || (user?.role === 'admin' && u.role === 'user')) ? (
                          <button onClick={() => confirmDelete(u.id, u.display_name)} className="text-security-red hover:text-red-700 dark:text-red-400 font-medium">
                            Sil
                          </button>
                        ) : (
                          <span className="text-slate-400 dark:text-dark-textLight text-xs italic">Yetki Yok</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-slate-500 dark:text-dark-textLight">
                      Sistemde henüz kayıtlı kullanıcı bulunmuyor.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* SİLME ONAY */}
      {userToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl w-96 shadow-2xl animate-fade-in border dark:border-dark-surfaceVariant">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-security-redBg dark:bg-dark-redBg mx-auto mb-4">
              <span className="text-2xl">⚠️</span>
            </div>
            <h3 className="text-xl font-bold text-center text-slate-800 dark:text-white mb-2">Emin misiniz?</h3>
            <p className="text-center text-slate-600 dark:text-dark-textLight mb-6">
              <span className="font-bold text-slate-800 dark:text-white">{userToDelete.name}</span> isimli kullanıcıyı tamamen silmek üzeresiniz.
            </p>
            <div className="flex space-x-3">
              <button onClick={() => setUserToDelete(null)} className="flex-1 bg-slate-100 dark:bg-dark-surfaceVariant dark:text-dark-textLight text-slate-700 hover:bg-slate-200 py-2.5 rounded-lg font-medium transition-colors">İptal</button>
              <button onClick={executeDelete} className="flex-1 bg-security-red dark:bg-red-600 text-white hover:bg-red-700 py-2.5 rounded-lg font-medium transition-colors">Evet, Sil</button>
            </div>
          </div>
        </div>
      )}

      {/* YENİ KULLANICI EKLEME */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl w-[400px] shadow-2xl animate-fade-in border dark:border-dark-surfaceVariant">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4">Yeni Kayıt</h3>
            
            {tempPassword ? (
              <div className="text-center space-y-4">
                <div className="p-1 bg-security-greenBg dark:bg-dark-greenBg border border-security-green/30 rounded-xl overflow-hidden">
                  <p className="text-sm text-security-green mb-1 mt-3 font-semibold">Yönetici oluşturuldu! Geçici şifresi:</p>
                  
                  {/*Kopyalanabilir Şifre Kartı */}
                  <div className="flex items-center justify-between bg-white dark:bg-dark-bg p-4 m-3 rounded-lg border border-security-green/20 shadow-sm">
                    <p className="text-2xl font-mono font-bold text-slate-800 dark:text-white tracking-widest flex-1">
                      {tempPassword}
                    </p>
                    <button 
                      onClick={handleCopyPassword}
                      className="p-2.5 bg-brand-action dark:bg-dark-surfaceVariant rounded-full hover:bg-brand-soft hover:text-white transition-colors"
                      title="Şifreyi Kopyala"
                    >
                      {isCopied ? <Check size={20} className="text-security-green" /> : <Copy size={20} className="text-brand dark:text-dark-primary" />}
                    </button>
                  </div>
                </div>
                
                <p className="text-xs text-security-red dark:text-red-400 font-bold px-2">
                  Lütfen bu şifreyi not alın, pencereyi kapattığınızda güvenlik sebebiyle bir daha gösterilmeyecektir!
                </p>
                <button onClick={closeModal} className="w-full bg-brand-soft dark:bg-dark-primary dark:text-dark-bg text-white hover:bg-brand py-3 rounded-lg font-bold tracking-wide transition-colors">
                  Tamam, Kopyaladım
                </button>
              </div>
            ) : (
              <form onSubmit={handleAddUser} className="space-y-4">
                {}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-dark-textLight mb-1">Ad Soyad (Zorunlu)</label>
                  <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} required placeholder="Örn: Ahmet Yılmaz" className="w-full px-4 py-2 border border-slate-300 dark:border-dark-surfaceVariant dark:bg-dark-bg dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-brand-soft" />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-dark-textLight mb-1">Rol Seçimi</label>
                  <select 
                    value={newRole} 
                    onChange={(e) => setNewRole(e.target.value)} 
                    className="w-full px-4 py-2 border border-slate-300 dark:border-dark-surfaceVariant dark:bg-dark-bg dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-brand-soft"
                  >
                    <option value="user">Sıradan Kullanıcı (Parmak İzi)</option>
                    {user?.role === 'super_admin' && (
                      <option value="admin">Yönetici (Admin Paneli)</option>
                    )}
                  </select>
                </div>

                {newRole !== 'user' && (
                  <div className="animate-fade-in">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-dark-textLight mb-1">E-posta Adresi (Zorunlu)</label>
                    <input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required placeholder="admin@touch2secure.com" className="w-full px-4 py-2 border border-slate-300 dark:border-dark-surfaceVariant dark:bg-dark-bg dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-brand-soft" />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-dark-textLight mb-1">Telefon Numarası (Opsiyonel)</label>
                  <input type="text" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="05XX XXX XX XX" className="w-full px-4 py-2 border border-slate-300 dark:border-dark-surfaceVariant dark:bg-dark-bg dark:text-white rounded-lg outline-none focus:ring-2 focus:ring-brand-soft" />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button type="button" onClick={closeModal} className="flex-1 bg-slate-100 dark:bg-dark-surfaceVariant dark:text-dark-textLight text-slate-700 hover:bg-slate-200 py-2.5 rounded-lg font-bold transition-colors">İptal</button>
                  <button type="submit" className="flex-1 bg-brand-soft dark:bg-dark-primary dark:text-dark-bg text-white hover:bg-brand py-2.5 rounded-lg font-bold transition-colors">Kaydet</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;