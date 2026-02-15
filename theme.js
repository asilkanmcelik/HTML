/* theme.js - Geliştirilmiş Tema Yönetimi */
(function () {
  'use strict';

  const KEY = "theme";
  const root = document.documentElement;
  
  // Sistem tercihini kontrol et
  function getSystemPreference() {
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  // Temayı uygula
  function applyTheme(mode) {
    root.setAttribute("data-theme", mode);
    root.style.colorScheme = mode;
    
    // Tema butonunu güncelle
    updateThemeButton(mode);
    
    // Meta theme-color'u güncelle (mobil tarayıcılar için)
    updateMetaThemeColor(mode);
  }

  // Tema butonunu güncelle
  function updateThemeButton(mode) {
    const button = document.querySelector('[data-theme-toggle]');
    if (!button) return;

    button.setAttribute("aria-pressed", String(mode === "dark"));
    button.setAttribute("aria-label", mode === "dark" ? "Aydınlık temaya geç" : "Karanlık temaya geç");
    
    const label = button.querySelector(".theme-label");
    if (label) {
      label.textContent = mode === "dark" ? "Karanlık" : "Aydınlık";
    }

    // Buton animasyonu
    button.style.transform = "scale(0.95)";
    setTimeout(() => {
      button.style.transform = "";
    }, 150);
  }

  // Meta theme-color güncelle
  function updateMetaThemeColor(mode) {
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.name = 'theme-color';
      document.head.appendChild(metaThemeColor);
    }
    
    // Tema renklerini ayarla
    const colors = {
      dark: '#070a14',
      light: '#f5f7ff'
    };
    
    metaThemeColor.content = colors[mode];
  }

  // Tema değiştir
  function toggleTheme() {
    const currentTheme = root.getAttribute("data-theme") || getSystemPreference();
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    
    // LocalStorage'a kaydet
    try {
      localStorage.setItem(KEY, newTheme);
    } catch (e) {
      console.warn('LocalStorage kullanılamıyor:', e);
    }
    
    // Yeni temayı uygula
    applyTheme(newTheme);
  }

  // Başlangıçta temayı ayarla
  function initializeTheme() {
    let savedTheme = null;
    
    try {
      savedTheme = localStorage.getItem(KEY);
    } catch (e) {
      console.warn('LocalStorage okunamıyor:', e);
    }
    
    const initialTheme = savedTheme || getSystemPreference();
    applyTheme(initialTheme);
  }

  // Sistem tercihindeki değişiklikleri dinle
  function watchSystemPreference() {
    if (!window.matchMedia) return;
    
    const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    
    // Modern API'yi kullan
    if (darkModeQuery.addEventListener) {
      darkModeQuery.addEventListener("change", (e) => {
        // Kullanıcı manuel olarak seçmediyse sistem tercihini uygula
        if (!localStorage.getItem(KEY)) {
          applyTheme(e.matches ? "dark" : "light");
        }
      });
    } 
    // Eski tarayıcılar için fallback
    else if (darkModeQuery.addListener) {
      darkModeQuery.addListener((e) => {
        if (!localStorage.getItem(KEY)) {
          applyTheme(e.matches ? "dark" : "light");
        }
      });
    }
  }

  // Klavye kısayolu (Ctrl/Cmd + Shift + L)
  function setupKeyboardShortcut() {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'L') {
        e.preventDefault();
        toggleTheme();
      }
    });
  }

  // Sayfa yüklendiğinde
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }

  function setup() {
    // Tema butonuna event listener ekle
    const themeButton = document.querySelector('[data-theme-toggle]');
    if (themeButton) {
      themeButton.addEventListener('click', toggleTheme);
      
      // Touch cihazlar için
      themeButton.addEventListener('touchstart', (e) => {
        e.currentTarget.style.transform = 'scale(0.95)';
      }, { passive: true });
      
      themeButton.addEventListener('touchend', (e) => {
        e.currentTarget.style.transform = '';
      }, { passive: true });
    }
    
    // Sistem tercihi dinleyicisini başlat
    watchSystemPreference();
    
    // Klavye kısayolunu ayarla
    setupKeyboardShortcut();
  }

  // Başlangıç temayı ayarla (sayfa yüklenmeden önce)
  initializeTheme();

  // Global erişim için
  window.themeManager = {
    toggle: toggleTheme,
    set: applyTheme,
    get: () => root.getAttribute("data-theme") || getSystemPreference()
  };

})();
