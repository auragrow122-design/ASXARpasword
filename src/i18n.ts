import type {Language, VaultCategory} from './types';

export interface TranslationDict {
  appName: string;
  tagline: string;
  navVault: string;
  navUpgrade: string;
  navSecurity: string;
  signOut: string;
  darkModeLabel: string;
  lightModeLabel: string;
  auth: {
    heroTitle: string;
    heroSubtitle: string;
    feature1Title: string;
    feature1Desc: string;
    feature2Title: string;
    feature2Desc: string;
    feature3Title: string;
    feature3Desc: string;
    loginTab: string;
    registerTab: string;
    loginTitle: string;
    registerTitle: string;
    loginDesc: string;
    registerDesc: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submitLogin: string;
    submitRegister: string;
    submitting: string;
    switchToRegister: string;
    switchToLogin: string;
    errInvalidEmail: string;
    errShortPassword: string;
    errEmailExists: string;
    errInvalidCreds: string;
    errGeneric: string;
  };
  vault: {
    title: string;
    subtitle: string;
    slotsUsed: string;
    freePlan: string;
    proPlan: string;
    upgradeCta: string;
    addPassword: string;
    searchPlaceholder: string;
    allCategories: string;
    categories: Record<VaultCategory, string>;
    emptyTitle: string;
    emptyDesc: string;
    emptyBtn: string;
    noResults: string;
    colService: string;
    colUsername: string;
    colPassword: string;
    colDetails: string;
    colActions: string;
    copy: string;
    copied: string;
    show: string;
    hide: string;
    edit: string;
    delete: string;
    confirmDelete: string;
    cancel: string;
    limitBannerTitle: string;
    limitBannerDesc: string;
  };
  modal: {
    addTitle: string;
    editTitle: string;
    serviceLabel: string;
    servicePlaceholder: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    generateBtn: string;
    strengthWeak: string;
    strengthMedium: string;
    strengthStrong: string;
    categoryLabel: string;
    urlLabel: string;
    urlPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveBtn: string;
    savingBtn: string;
    cancelBtn: string;
    errMissing: string;
  };
  upgrade: {
    title: string;
    subtitle: string;
    freeName: string;
    freeLimit: string;
    freePrice: string;
    proName: string;
    proLimit: string;
    proPrice: string;
    howToTitle: string;
    howToDesc: string;
    telegramHandle: string;
    openTelegram: string;
    copyHandle: string;
    yourEmailLabel: string;
    copyEmail: string;
    copied: string;
    close: string;
  };
  admin: {
    backToApp: string;
    title: string;
    subtitle: string;
    setupTitle: string;
    setupDesc: string;
    loginTitle: string;
    loginDesc: string;
    passcodeLabel: string;
    passcodePlaceholder: string;
    setupBtn: string;
    loginBtn: string;
    logoutBtn: string;
    refreshBtn: string;
    totalUsersLabel: string;
    proUsersLabel: string;
    totalPasswordsLabel: string;
    usersTableTitle: string;
    colEmail: string;
    colRegisteredAt: string;
    colSavedPasswords: string;
    colPlan: string;
    colManage: string;
    grantPro: string;
    revokePro: string;
    noUsers: string;
    errWrongPasscode: string;
    errShortPasscode: string;
  };
  pwa: {
    installBtn: string;
    guideTitle: string;
    guideSubtitle: string;
    iosStep1: string;
    iosStep2: string;
    androidStep1: string;
    androidStep2: string;
    linkLabel: string;
    closeBtn: string;
    offlineBanner: string;
    zipTitle: string;
    zipDesc: string;
    zipBtn: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  uz: {
    appName: 'ASXAR',
    tagline: 'Shaxsiy parollar ombori',
    navVault: 'Ombor',
    navUpgrade: '100 joy olish',
    navSecurity: 'Xavfsizlik',
    signOut: 'Chiqish',
    darkModeLabel: "Qorong'u rejim",
    lightModeLabel: "Yorug' rejim",
    auth: {
      heroTitle: "Parollaringizni bir joyda xavfsiz saqlang",
      heroSubtitle:
        "Instagram, Gmail, bank ilovalari va boshqa barcha hisoblaringiz parolini esdan chiqarmaslik uchun ASXAR omboriga saqlang.",
      feature1Title: "Shifrlangan himoya",
      feature1Desc: "Barcha saqlangan parollar serverda AES-256-GCM algoritmi bilan himoyalanadi.",
      feature2Title: "Bepul 5 ta parol joyi",
      feature2Desc: "Ro'yxatdan o'tishingiz bilan 5 ta eng muhim parolingizni bepul saqlashingiz mumkin.",
      feature3Title: "100 joyga kengaytirish",
      feature3Desc: "Ko'proq joy kerak bo'lsa, @Nox_Ismoilov orqali atigi 10 000 so'mga 100 joy oling.",
      loginTab: 'Kirish',
      registerTab: "Ro'yxatdan o'tish",
      loginTitle: 'Hisobingizga kiring',
      registerTitle: 'Yangi hisob oching',
      loginDesc: 'Gmail manzilingiz va parolingizni kiriting.',
      registerDesc: "Saqlangan parollaringizga kirish uchun Gmail va parol o'rnating.",
      emailLabel: 'Gmail manzilingiz',
      emailPlaceholder: 'ismingiz@gmail.com',
      passwordLabel: 'Gmail paroli',
      passwordPlaceholder: 'Kamida 6 ta belgi',
      submitLogin: 'Kirish',
      submitRegister: "Ro'yxatdan o'tish",
      submitting: 'Tekshirilmoqda...',
      switchToRegister: "Hisobingiz yo'qmi? Ro'yxatdan o'ting",
      switchToLogin: 'Hisobingiz bormi? Tizimga kiring',
      errInvalidEmail: "To'g'ri Gmail manzilini kiriting.",
      errShortPassword: "Parol kamida 6 ta belgidan iborat bo'lishi kerak.",
      errEmailExists: "Bu Gmail manzili allaqachon ro'yxatdan o'tgan.",
      errInvalidCreds: "Gmail yoki parol noto'g'ri.",
      errGeneric: "Xatolik yuz berdi. Qaytadan urinib ko'ring.",
    },
    vault: {
      title: 'Mening parollarim',
      subtitle: 'Barcha saqlangan hisoblar bir joyda',
      slotsUsed: 'Ishlatilgan joy',
      freePlan: 'Bepul tarif · 5 joy',
      proPlan: 'Pro tarif · 100 joy',
      upgradeCta: '100 joy olish (10 ming)',
      addPassword: 'Yangi parol',
      searchPlaceholder: 'Xizmat nomi yoki login bo‘yicha qidirish...',
      allCategories: 'Hammasi',
      categories: {
        social: 'Ijtimoiy',
        finance: 'Moliya',
        work: 'Ish',
        personal: 'Shaxsiy',
        other: 'Boshqa',
      },
      emptyTitle: 'Hali parollar saqlanmagan',
      emptyDesc:
        'Birinchi parolingizni qo‘shing — endi muhim hisoblaringiz paroli hech qachon esdan chiqmaydi.',
      emptyBtn: "Birinchi parolni qo'shish",
      noResults: "Qidiruv bo'yicha hech narsa topilmadi.",
      colService: 'Xizmat / Platforma',
      colUsername: 'Login / Gmail',
      colPassword: 'Parol',
      colDetails: 'Turkum va sana',
      colActions: 'Amallar',
      copy: 'Nusxa',
      copied: 'Nusxalandi',
      show: "Ko'rsatish",
      hide: 'Yashirish',
      edit: 'Tahrirlash',
      delete: "O'chirish",
      confirmDelete: "Haqiqatan o'chirish?",
      cancel: 'Bekor qilish',
      limitBannerTitle: "Maksimal 5 ta parol joyi to'ldi",
      limitBannerDesc:
        "100 ta parol joyini ochish uchun Telegramda @Nox_Ismoilov ga yozing (narxi 10 000 so'm).",
    },
    modal: {
      addTitle: "Yangi parol qo'shish",
      editTitle: 'Parolni tahrirlash',
      serviceLabel: 'Nimaning paroli? (Xizmat nomi)',
      servicePlaceholder: 'Masalan: Instagram, Telegram, Agrobank',
      usernameLabel: 'Login, telefon yoki Gmail',
      usernamePlaceholder: 'username yoki email@gmail.com',
      passwordLabel: 'Parol',
      passwordPlaceholder: 'Parolni kiriting yoki yarating',
      generateBtn: 'Kuchli parol yaratish',
      strengthWeak: 'Kuchsiz',
      strengthMedium: "O'rtacha",
      strengthStrong: 'Kuchli',
      categoryLabel: 'Turkum',
      urlLabel: 'Sayt havolasi (ixtiyoriy)',
      urlPlaceholder: 'https://instagram.com',
      notesLabel: 'Izoh (ixtiyoriy)',
      notesPlaceholder: "Qo'shimcha eslatma...",
      saveBtn: 'Saqlash',
      savingBtn: 'Saqlanmoqda...',
      cancelBtn: 'Bekor qilish',
      errMissing: 'Xizmat nomi va parolni kiriting.',
    },
    upgrade: {
      title: '100 ta parol joyiga kengaytiring',
      subtitle: "5 ta bepul joy yetarli bo'lmasa, ASXAR Pro tarifini faollashtiring.",
      freeName: 'Bepul tarif',
      freeLimit: '5 ta parol',
      freePrice: "0 so'm",
      proName: 'ASXAR Pro',
      proLimit: '100 ta parol',
      proPrice: "10 000 so'm",
      howToTitle: 'Qanday sotib olish mumkin?',
      howToDesc:
        "Telegram orqali @Nox_Ismoilov ga yozing va ro'yxatdan o'tgan Gmail manzilingizni yuboring. To'lov (10 000 so'm) tasdiqlangach hisobingizda 100 ta joy ochiladi.",
      telegramHandle: '@Nox_Ismoilov',
      openTelegram: 'Telegramda yozish',
      copyHandle: 'Nikni nusxalash',
      yourEmailLabel: 'Sizning Gmail manzilingiz:',
      copyEmail: 'Gmailni nusxalash',
      copied: 'Nusxalandi',
      close: 'Yopish',
    },
    admin: {
      backToApp: 'Ilovaga qaytish',
      title: 'ASXAR Admin Panel',
      subtitle: "Ro'yxatdan o'tgan foydalanuvchilar statistikasi va tarif boshqaruvi",
      setupTitle: "Admin parolini o'rnating",
      setupDesc:
        'Bu admin panelga birinchi kirish. Xavfsizlik uchun o‘zingizning maxfiy admin parolingizni yarating.',
      loginTitle: 'Admin panelga kirish',
      loginDesc: 'Davom etish uchun admin parolini kiriting.',
      passcodeLabel: 'Admin paroli',
      passcodePlaceholder: 'Kamida 4 ta belgi',
      setupBtn: 'Saqlash va kirish',
      loginBtn: 'Kirish',
      logoutBtn: 'Admin chiqish',
      refreshBtn: 'Yangilash',
      totalUsersLabel: "Ro'yxatdan o'tganlar",
      proUsersLabel: '100 joyli (Pro) foydalanuvchilar',
      totalPasswordsLabel: 'Jami saqlangan parollar',
      usersTableTitle: "Ro'yxatdan o'tgan foydalanuvchilar ro'yxati",
      colEmail: 'Gmail manzili',
      colRegisteredAt: "Ro'yxatdan o'tgan sana",
      colSavedPasswords: 'Saqlangan parollar',
      colPlan: 'Tarif',
      colManage: 'Boshqarish',
      grantPro: '100 joy berish',
      revokePro: '5 joyga qaytarish',
      noUsers: "Hozircha hech kim ro'yxatdan o'tmagan.",
      errWrongPasscode: "Admin paroli noto'g'ri.",
      errShortPasscode: "Parol kamida 4 ta belgidan iborat bo'lishi kerak.",
    },
    pwa: {
      installBtn: "Telefonga o'rnatish",
      guideTitle: "ASXAR ni telefonga o'rnatish",
      guideSubtitle: "Ilova sifatida asosiy ekranga qo'shing",
      iosStep1: "Safari pastki panelidagi Ulashish (Share) tugmasini bosing",
      iosStep2: "Pastga tushib «Ekran boshiga qo'shish» (Add to Home Screen) ni tanlang.",
      androidStep1: "Brauzerning o'ng yuqori qismidagi menyuni (⋮) oching.",
      androidStep2: "«Ilovani o'rnatish» (Install app) yoki «Asosiy ekranga qo'shish» ni bosing.",
      linkLabel: "Telefonda ochish uchun havola:",
      closeBtn: 'Yopish',
      offlineBanner: "Oflayn rejim — internet aloqasi yo'q.",
      zipTitle: 'ZIP papka yuklab olish (APK / GitHub)',
      zipDesc: "Ichida tayyor Android loyihasi va GitHub Actions bor — GitHub'ga yuklasangiz avtomatik APK yig'iladi.",
      zipBtn: 'ASXAR-app.zip yuklab olish',
    },
  },
  ru: {
    appName: 'ASXAR',
    tagline: 'Личное хранилище паролей',
    navVault: 'Хранилище',
    navUpgrade: 'Получить 100 мест',
    navSecurity: 'Безопасность',
    signOut: 'Выйти',
    darkModeLabel: 'Тёмная тема',
    lightModeLabel: 'Светлая тема',
    auth: {
      heroTitle: 'Надёжно храните все пароли в одном месте',
      heroSubtitle:
        'Сохраняйте пароли от Instagram, Gmail, банковских приложений и других сервисов в ASXAR, чтобы никогда их не забывать.',
      feature1Title: 'Шифрование данных',
      feature1Desc: 'Все сохранённые пароли защищены на сервере алгоритмом AES-256-GCM.',
      feature2Title: '5 мест бесплатно',
      feature2Desc: 'Сразу после регистрации вы можете бесплатно сохранить 5 важных паролей.',
      feature3Title: 'Расширение до 100 мест',
      feature3Desc: 'Нужно больше места? Напишите @Nox_Ismoilov в Telegram — 100 мест всего за 10 000 сум.',
      loginTab: 'Вход',
      registerTab: 'Регистрация',
      loginTitle: 'Войдите в аккаунт',
      registerTitle: 'Создайте аккаунт',
      loginDesc: 'Введите ваш Gmail и пароль.',
      registerDesc: 'Укажите Gmail и придумайте пароль для доступа к хранилищу.',
      emailLabel: 'Ваш Gmail',
      emailPlaceholder: 'name@gmail.com',
      passwordLabel: 'Пароль Gmail',
      passwordPlaceholder: 'Минимум 6 символов',
      submitLogin: 'Войти',
      submitRegister: 'Зарегистрироваться',
      submitting: 'Проверка...',
      switchToRegister: 'Нет аккаунта? Зарегистрируйтесь',
      switchToLogin: 'Уже есть аккаунт? Войдите',
      errInvalidEmail: 'Введите корректный адрес Gmail.',
      errShortPassword: 'Пароль должен содержать минимум 6 символов.',
      errEmailExists: 'Этот Gmail уже зарегистрирован.',
      errInvalidCreds: 'Неверный Gmail или пароль.',
      errGeneric: 'Произошла ошибка. Попробуйте снова.',
    },
    vault: {
      title: 'Мои пароли',
      subtitle: 'Все сохранённые аккаунты под рукой',
      slotsUsed: 'Использовано мест',
      freePlan: 'Бесплатный · 5 мест',
      proPlan: 'Pro тариф · 100 мест',
      upgradeCta: '100 мест (10 тыс)',
      addPassword: 'Новый пароль',
      searchPlaceholder: 'Поиск по сервису или логину...',
      allCategories: 'Все',
      categories: {
        social: 'Соцсети',
        finance: 'Финансы',
        work: 'Работа',
        personal: 'Личное',
        other: 'Другое',
      },
      emptyTitle: 'Пароли ещё не добавлены',
      emptyDesc: 'Добавьте первый пароль — теперь вы никогда не забудете данные для входа.',
      emptyBtn: 'Добавить первый пароль',
      noResults: 'По вашему запросу ничего не найдено.',
      colService: 'Сервис',
      colUsername: 'Логин / Gmail',
      colPassword: 'Пароль',
      colDetails: 'Категория и дата',
      colActions: 'Действия',
      copy: 'Копия',
      copied: 'Скопировано',
      show: 'Показать',
      hide: 'Скрыть',
      edit: 'Изменить',
      delete: 'Удалить',
      confirmDelete: 'Удалить?',
      cancel: 'Отмена',
      limitBannerTitle: 'Достигнут лимит в 5 паролей',
      limitBannerDesc:
        'Чтобы получить 100 мест, напишите в Telegram @Nox_Ismoilov (стоимость 10 000 сум).',
    },
    modal: {
      addTitle: 'Добавить пароль',
      editTitle: 'Редактировать пароль',
      serviceLabel: 'Название сервиса',
      servicePlaceholder: 'Например: Instagram, Telegram, Банк',
      usernameLabel: 'Логин, телефон или Gmail',
      usernamePlaceholder: 'username или email@gmail.com',
      passwordLabel: 'Пароль',
      passwordPlaceholder: 'Введите или сгенерируйте пароль',
      generateBtn: 'Сгенерировать',
      strengthWeak: 'Слабый',
      strengthMedium: 'Средний',
      strengthStrong: 'Надёжный',
      categoryLabel: 'Категория',
      urlLabel: 'Ссылка на сайт (необязательно)',
      urlPlaceholder: 'https://instagram.com',
      notesLabel: 'Заметка (необязательно)',
      notesPlaceholder: 'Дополнительная информация...',
      saveBtn: 'Сохранить',
      savingBtn: 'Сохранение...',
      cancelBtn: 'Отмена',
      errMissing: 'Укажите название сервиса и пароль.',
    },
    upgrade: {
      title: 'Расширьте хранилище до 100 паролей',
      subtitle: 'Если 5 бесплатных мест недостаточно, подключите тариф ASXAR Pro.',
      freeName: 'Бесплатный',
      freeLimit: '5 паролей',
      freePrice: '0 сум',
      proName: 'ASXAR Pro',
      proLimit: '100 паролей',
      proPrice: '10 000 сум',
      howToTitle: 'Как приобрести?',
      howToDesc:
        'Напишите в Telegram @Nox_Ismoilov и отправьте ваш Gmail. После оплаты (10 000 сум) вам откроют 100 мест для паролей.',
      telegramHandle: '@Nox_Ismoilov',
      openTelegram: 'Написать в Telegram',
      copyHandle: 'Копировать ник',
      yourEmailLabel: 'Ваш Gmail:',
      copyEmail: 'Копировать Gmail',
      copied: 'Скопировано',
      close: 'Закрыть',
    },
    admin: {
      backToApp: 'Вернуться в приложение',
      title: 'ASXAR Админ-панель',
      subtitle: 'Количество зарегистрированных пользователей и управление тарифами',
      setupTitle: 'Задайте пароль администратора',
      setupDesc: 'Первый вход в админ-панель. Придумайте надёжный код доступа.',
      loginTitle: 'Вход в админ-панель',
      loginDesc: 'Введите пароль администратора для просмотра статистики.',
      passcodeLabel: 'Пароль администратора',
      passcodePlaceholder: 'Минимум 4 символа',
      setupBtn: 'Сохранить и войти',
      loginBtn: 'Войти',
      logoutBtn: 'Выйти из админки',
      refreshBtn: 'Обновить',
      totalUsersLabel: 'Всего регистраций',
      proUsersLabel: 'Пользователей Pro (100 мест)',
      totalPasswordsLabel: 'Всего паролей в базе',
      usersTableTitle: 'Зарегистрированные пользователи',
      colEmail: 'Gmail',
      colRegisteredAt: 'Дата регистрации',
      colSavedPasswords: 'Паролей',
      colPlan: 'Тариф',
      colManage: 'Управление',
      grantPro: 'Выдать 100 мест',
      revokePro: 'Вернуть 5 мест',
      noUsers: 'Пока нет зарегистрированных пользователей.',
      errWrongPasscode: 'Неверный пароль администратора.',
      errShortPasscode: 'Пароль должен быть не короче 4 символов.',
    },
    pwa: {
      installBtn: 'Скачать на телефон',
      guideTitle: 'Установить ASXAR на телефон',
      guideSubtitle: 'Добавьте как полноценное приложение на экран',
      iosStep1: 'Нажмите кнопку «Поделиться» в нижней панели Safari',
      iosStep2: 'Прокрутите вниз и выберите «На экран «Домой»» (Add to Home Screen).',
      androidStep1: 'Откройте меню браузера Chrome (⋮ в правом верхнем углу).',
      androidStep2: 'Нажмите «Установить приложение» или «Добавить на главный экран».',
      linkLabel: 'Ссылка для открытия на телефоне:',
      closeBtn: 'Закрыть',
      offlineBanner: 'Офлайн-режим — нет подключения к интернету.',
      zipTitle: 'Скачать ZIP-папку (для APK / GitHub)',
      zipDesc: 'Внутри готовый Android-проект и GitHub Actions — загрузите в GitHub для сборки APK.',
      zipBtn: 'Скачать ASXAR-app.zip',
    },
  },
  en: {
    appName: 'ASXAR',
    tagline: 'Personal Password Vault',
    navVault: 'Vault',
    navUpgrade: 'Get 100 Slots',
    navSecurity: 'Security',
    signOut: 'Sign out',
    darkModeLabel: 'Dark mode',
    lightModeLabel: 'Light mode',
    auth: {
      heroTitle: 'Keep every password safe in one vault',
      heroSubtitle:
        'Save passwords for Instagram, Gmail, banking apps, and every account in ASXAR so you never forget them again.',
      feature1Title: 'Encrypted storage',
      feature1Desc: 'Saved passwords are encrypted on the server using AES-256-GCM.',
      feature2Title: '5 free password slots',
      feature2Desc: 'Start saving up to 5 essential passwords immediately after registration.',
      feature3Title: 'Upgrade to 100 slots',
      feature3Desc: 'Need more space? Contact @Nox_Ismoilov on Telegram to unlock 100 slots for 10,000 UZS.',
      loginTab: 'Sign in',
      registerTab: 'Register',
      loginTitle: 'Sign in to ASXAR',
      registerTitle: 'Create your account',
      loginDesc: 'Enter your Gmail address and password.',
      registerDesc: 'Set your Gmail and password to protect your saved vault.',
      emailLabel: 'Gmail address',
      emailPlaceholder: 'you@gmail.com',
      passwordLabel: 'Gmail password',
      passwordPlaceholder: 'At least 6 characters',
      submitLogin: 'Sign in',
      submitRegister: 'Create account',
      submitting: 'Verifying...',
      switchToRegister: 'New here? Create an account',
      switchToLogin: 'Already registered? Sign in',
      errInvalidEmail: 'Please enter a valid Gmail address.',
      errShortPassword: 'Password must be at least 6 characters.',
      errEmailExists: 'This Gmail is already registered.',
      errInvalidCreds: 'Incorrect Gmail or password.',
      errGeneric: 'Something went wrong. Please try again.',
    },
    vault: {
      title: 'My Passwords',
      subtitle: 'All your saved accounts organized in one place',
      slotsUsed: 'Slots used',
      freePlan: 'Free plan · 5 slots',
      proPlan: 'Pro plan · 100 slots',
      upgradeCta: 'Get 100 slots (10k)',
      addPassword: 'Add password',
      searchPlaceholder: 'Search by service or username...',
      allCategories: 'All',
      categories: {
        social: 'Social',
        finance: 'Finance',
        work: 'Work',
        personal: 'Personal',
        other: 'Other',
      },
      emptyTitle: 'No passwords saved yet',
      emptyDesc: 'Add your first password so you never lose access to your important accounts.',
      emptyBtn: 'Save first password',
      noResults: 'No matching passwords found.',
      colService: 'Service',
      colUsername: 'Username / Gmail',
      colPassword: 'Password',
      colDetails: 'Category & updated',
      colActions: 'Actions',
      copy: 'Copy',
      copied: 'Copied',
      show: 'Show',
      hide: 'Hide',
      edit: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Confirm?',
      cancel: 'Cancel',
      limitBannerTitle: 'Maximum 5 password slots reached',
      limitBannerDesc:
        'Message @Nox_Ismoilov on Telegram to unlock 100 slots for 10,000 UZS.',
    },
    modal: {
      addTitle: 'Save new password',
      editTitle: 'Edit saved password',
      serviceLabel: 'Service or app name',
      servicePlaceholder: 'e.g. Instagram, Telegram, Bank',
      usernameLabel: 'Username, phone, or Gmail',
      usernamePlaceholder: 'username or email@gmail.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter or generate a password',
      generateBtn: 'Generate strong',
      strengthWeak: 'Weak',
      strengthMedium: 'Fair',
      strengthStrong: 'Strong',
      categoryLabel: 'Category',
      urlLabel: 'Website URL (optional)',
      urlPlaceholder: 'https://instagram.com',
      notesLabel: 'Notes (optional)',
      notesPlaceholder: 'Extra details...',
      saveBtn: 'Save password',
      savingBtn: 'Saving...',
      cancelBtn: 'Cancel',
      errMissing: 'Please enter a service name and password.',
    },
    upgrade: {
      title: 'Unlock 100 password slots',
      subtitle: 'Upgrade from 5 free slots to ASXAR Pro for 100 passwords.',
      freeName: 'Free',
      freeLimit: '5 passwords',
      freePrice: '0 UZS',
      proName: 'ASXAR Pro',
      proLimit: '100 passwords',
      proPrice: '10,000 UZS',
      howToTitle: 'How to purchase?',
      howToDesc:
        'Send a message to @Nox_Ismoilov on Telegram with your registered Gmail address. After payment (10,000 UZS), 100 slots will be activated.',
      telegramHandle: '@Nox_Ismoilov',
      openTelegram: 'Message on Telegram',
      copyHandle: 'Copy username',
      yourEmailLabel: 'Your Gmail address:',
      copyEmail: 'Copy Gmail',
      copied: 'Copied',
      close: 'Close',
    },
    admin: {
      backToApp: 'Back to app',
      title: 'ASXAR Admin Panel',
      subtitle: 'Registered user count and plan management',
      setupTitle: 'Create admin passcode',
      setupDesc: 'First-time setup. Choose a private passcode to protect the admin panel.',
      loginTitle: 'Admin authentication',
      loginDesc: 'Enter the admin passcode to view registration stats.',
      passcodeLabel: 'Admin passcode',
      passcodePlaceholder: 'At least 4 characters',
      setupBtn: 'Save & unlock',
      loginBtn: 'Unlock',
      logoutBtn: 'Lock admin',
      refreshBtn: 'Refresh',
      totalUsersLabel: 'Registered Users',
      proUsersLabel: '100-Slot (Pro) Users',
      totalPasswordsLabel: 'Total Saved Passwords',
      usersTableTitle: 'Registered Accounts',
      colEmail: 'Gmail',
      colRegisteredAt: 'Registered',
      colSavedPasswords: 'Passwords',
      colPlan: 'Plan',
      colManage: 'Manage',
      grantPro: 'Grant 100 slots',
      revokePro: 'Reset to 5 slots',
      noUsers: 'No registered users yet.',
      errWrongPasscode: 'Incorrect admin passcode.',
      errShortPasscode: 'Passcode must be at least 4 characters.',
    },
    pwa: {
      installBtn: 'Install App',
      guideTitle: 'Install ASXAR on your phone',
      guideSubtitle: 'Add to your home screen like a native app',
      iosStep1: 'Tap the Share button in the Safari toolbar',
      iosStep2: 'Scroll down and tap "Add to Home Screen".',
      androidStep1: 'Open your Chrome browser menu (⋮ in the top right).',
      androidStep2: 'Tap "Install app" or "Add to Home screen".',
      linkLabel: 'Open this link on your phone:',
      closeBtn: 'Close',
      offlineBanner: 'Offline mode — no internet connection.',
      zipTitle: 'Download ZIP folder (for APK / GitHub)',
      zipDesc: 'Includes the Android project and GitHub Actions workflow to build ASXAR.apk automatically.',
      zipBtn: 'Download ASXAR-app.zip',
    },
  },
};
