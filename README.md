# Smart Lock - Akıllı Kilit Sistemi (Web Paneli)

Bu proje, parmak izi okuyuculu IoT tabanlı Akıllı Kilit sisteminin yönetimini sağlayan modern ve güvenli bir web arayüzüdür. Yöneticiler bu panel üzerinden cihaz loglarını gerçek zamanlı takip edebilir, sistem ayarlarını yapılandırabilir ve yetkilendirme işlemlerini gerçekleştirebilir.

## 🚀 Kullanılan Teknolojiler

* **Frontend Framework:** React (Vite)
* **Stil & UI:** Tailwind CSS & Lucide Icons
* **Yönlendirme (Routing):** React Router v6
* **Durum Yönetimi (State):** React Context API (AuthContext)
* **HTTP İstemcisi:** Axios (Interceptor destekli, Token bazlı mimari)

## ⚡ Kurulum ve Çalıştırma

Projeyi bilgisayarınızda yerel ortamda çalıştırmak için aşağıdaki komutları terminalinizde sırasıyla çalıştırın. *(Not: Bilgisayarınızda Node.js'in yüklü olduğundan emin olun.)*

```bash
# 1. Repoyu bilgisayarınıza klonlayın:
git clone [https://github.com/Zeynep-GD/smart-lock-web.git](https://github.com/Zeynep-GD/smart-lock-web.git)

# 2. Proje dizinine girin:
cd smart-lock-web

# 3. Gerekli bağımlılıkları yükleyin:
npm install

# 4. Geliştirme sunucusunu başlatın:
npm run dev
```

## 👥 Sistem Rolleri ve Yetkiler

Sistemde Rol Bazlı Erişim Kontrolü (RBAC) uygulanmaktadır.

Sıradan Kullanıcı: Web paneline erişimi yoktur. Yalnızca sisteme kayıtlı parmak iziyle kapıdan fiziksel geçiş yapabilir.

Yönetici (Admin): Panele giriş yapabilir. Cihaz loglarını inceleyebilir, CSV olarak indirebilir ve sıradan kullanıcıları sistemden silebilir.

Süper Admin: Sistemin en yetkili hesabıdır. Tüm admin yetkilerine ek olarak; sistemin hata limit ayarlarını değiştirebilir ve yeni yöneticiler (admin) oluşturabilir.
