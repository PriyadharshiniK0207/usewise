import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppLanguage = 'en' | 'ta';

const LANG_KEY = 'usewise.language.v1';

const TRANSLATIONS = {
  en: {
    // Tabs
    tabHome: 'Home',
    tabItems: 'Items',
    tabAdd: 'Add',
    tabSettings: 'Settings',
    // Auth
    welcomeBack: 'Welcome back',
    signInSub: 'Sign in to manage your smart reminders',
    email: 'Email',
    password: 'Password',
    forgotPassword: 'Forgot password?',
    signIn: 'Sign In',
    newToApp: 'New to UseWise?',
    createAccount: 'Create account',
    registerTab: 'Register',
    fullName: 'Full Name',
    confirmPassword: 'Confirm Password',
    loginHeadline: 'Never miss an\nexpiry date.',
    registerHeadline: 'Start tracking\nin 30 seconds.',
    alreadyHaveAccount: 'Already have an account?',
    joinTitle: 'Create Your Free Account',
    joinSub: 'Track expiry dates, save money & get timely alerts.',
    // Home
    goodMorning: 'GOOD MORNING',
    goodAfternoon: 'GOOD AFTERNOON',
    goodEvening: 'GOOD EVENING',
    safe: 'Safe',
    soon: 'Soon',
    expired: 'Expired',
    guide: 'Guide',
    moneySaved: 'MONEY SAVED',
    usedBeforeExpiry: 'used before expiry',
    next7Days: 'Next 7 Days',
    fullCalendar: 'Full Calendar',
    quickAdd: 'Quick Add',
    upcomingUrgent: 'Upcoming & Urgent',
    seeAll: 'See all',
    byCategory: 'By Category',
    estimatedSpend: 'ESTIMATED RENEWAL SPEND',
    // Items
    allItems: 'All Items',
    all: 'All',
    allCategories: 'All Categories',
    searchPlaceholder: 'Search items or notes...',
    // Item Detail
    markRenewed: 'Mark as Renewed',
    markUsed: 'Mark as Used (Saved!)',
    unmarkUsed: 'Restore as Active',
    edit: 'Edit',
    delete: 'Delete',
    renewalTimeline: 'Renewal Timeline',
    // Settings
    settings: 'Settings',
    language: 'Language',
    appearanceTheme: 'APPEARANCE & THEME',
    mode: 'Mode',
    colorTheme: 'Color Theme',
    allColors: 'All Colors',
    notifications: 'NOTIFICATIONS',
    reminderTime: 'Reminder Time',
    sendTestAlert: 'Send Test Alert',
    dataBackup: 'DATA & BACKUP',
    exportCsv: 'Export Backup (CSV)',
    exportCsvSub: 'Save or share all items as Excel sheet',
    securityLegal: 'SECURITY & LEGAL',
    changePassword: 'Change Password',
    privacyPolicy: 'Privacy Policy',
    terms: 'Terms of Service',
    deleteAccount: 'Delete Account',
    signOut: 'Sign Out',
    howWorks: 'How UseWise Works',
    // Scanner
    scanBarcode: 'Scan Barcode',
    scanSubtitle: 'Auto-fill product name & category',
    quickScan: 'Scan Product'
  },
  ta: {
    // Tabs
    tabHome: 'முகப்பு',
    tabItems: 'பொருட்கள்',
    tabAdd: 'சேர்',
    tabSettings: 'அமைப்புகள்',
    // Auth
    welcomeBack: 'மீண்டும் வருக',
    signInSub: 'உங்கள் நினைவூட்டல்களைப் பார்க்க உள்நுழையவும்',
    email: 'மின்னஞ்சல்',
    password: 'கடவுச்சொல்',
    forgotPassword: 'கடவுச்சொல் மறந்ததா?',
    signIn: 'உள்நுழை',
    newToApp: 'புதிய பயனரா?',
    createAccount: 'கணக்கு தொடங்கு',
    registerTab: 'பதிவு',
    fullName: 'முழுப் பெயர்',
    confirmPassword: 'கடவுச்சொல் உறுதி',
    loginHeadline: 'எந்த காலாவதியையும்\nதவறவிடாதீர்கள்.',
    registerHeadline: '30 நொடிகளில்\nகண்காணிக்கலாம்.',
    alreadyHaveAccount: 'ஏற்கனவே கணக்கு உள்ளதா?',
    joinTitle: 'இலவச கணக்கு தொடங்குக',
    joinSub: 'காலாவதி தேதிகளை கண்காணித்து பணத்தை சேமிக்கவும்.',
    // Home
    goodMorning: 'காலை வணக்கம்',
    goodAfternoon: 'மதிய வணக்கம்',
    goodEvening: 'மாலை வணக்கம்',
    safe: 'பாதுகாப்பு',
    soon: 'விரைவில்',
    expired: 'காலாவதி',
    guide: 'வழிகாட்டி',
    moneySaved: 'சேமித்த பணம்',
    usedBeforeExpiry: 'காலாவதிக்கு முன் பயன்பாடு',
    next7Days: 'அடுத்த 7 நாட்கள்',
    fullCalendar: 'முழு நாட்காட்டி',
    quickAdd: 'விரைவாக சேர்',
    upcomingUrgent: 'விரைவில் காலாவதி',
    seeAll: 'அனைத்தும்',
    byCategory: 'வகை வாரியாக',
    estimatedSpend: 'மாதாந்திர புதுப்பிப்பு செலவு',
    // Items
    allItems: 'எல்லா பொருட்கள்',
    all: 'அனைத்தும்',
    allCategories: 'எல்லா வகைகளும்',
    searchPlaceholder: 'பொருட்களை தேடுங்கள்...',
    // Item Detail
    markRenewed: 'புதுப்பிக்கப்பட்டது',
    markUsed: 'பயன்படுத்தப்பட்டது (சேமிப்பு!)',
    unmarkUsed: 'மீண்டும் சேர்',
    edit: 'திருத்து',
    delete: 'நீக்கு',
    renewalTimeline: 'புதுப்பிப்பு வரலாறு',
    // Settings
    settings: 'அமைப்புகள்',
    language: 'மொழி',
    appearanceTheme: 'தோற்றம் & வண்ணம்',
    mode: 'முறை',
    colorTheme: 'நிற தீம்',
    allColors: 'எல்லா நிறங்கள்',
    notifications: 'அறிவிப்புகள்',
    reminderTime: 'நினைவூட்டல் நேரம்',
    sendTestAlert: 'சோதனை அலர்ட் அனுப்பு',
    dataBackup: 'தரவு & காப்பு',
    exportCsv: 'CSV அறிக்கை ஏற்றுமதி',
    exportCsvSub: 'Excel கோப்பாக சேமித்து பகிரவும்',
    securityLegal: 'பாதுகாப்பு & சட்டம்',
    changePassword: 'கடவுச்சொல் மாற்று',
    privacyPolicy: 'தனியுரிமைக் கொள்கை',
    terms: 'விதிமுறைகள்',
    deleteAccount: 'கணக்கை நீக்கு',
    signOut: 'வெளியேறு',
    howWorks: 'UseWise எப்படி இயங்கும்',
    // Scanner
    scanBarcode: 'பார்கோடு ஸ்கேன்',
    scanSubtitle: 'பெயர் & வகை தானாக நிரப்பப்படும்',
    quickScan: 'ஸ்கேன் செய்'
  }
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  setLanguage: () => undefined,
  t: (key) => TRANSLATIONS.en[key]
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLangState] = useState<AppLanguage>('en');

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(LANG_KEY)
      .then((saved) => {
        if (mounted && (saved === 'en' || saved === 'ta')) {
          setLangState(saved);
        }
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLangState(lang);
    void AsyncStorage.setItem(LANG_KEY, lang).catch(() => undefined);
  }, []);

  const t = useCallback(
    (key: TranslationKey) => TRANSLATIONS[language][key] ?? TRANSLATIONS.en[key],
    [language]
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
