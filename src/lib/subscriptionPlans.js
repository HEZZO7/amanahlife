// Subscription Plans Configuration with Multi-Currency Support

export const COUNTRIES_AND_CURRENCIES = {
  SA: { name: 'السعودية', nameEn: 'Saudi Arabia', currency: 'SAR', symbol: 'ر.س', code: 'SAR' },
  AE: { name: 'الإمارات', nameEn: 'UAE', currency: 'AED', symbol: 'د.إ', code: 'AED' },
  EG: { name: 'مصر', nameEn: 'Egypt', currency: 'EGP', symbol: 'ج.م', code: 'EGP' },
  KW: { name: 'الكويت', nameEn: 'Kuwait', currency: 'KWD', symbol: 'د.ك', code: 'KWD' },
  QA: { name: 'قطر', nameEn: 'Qatar', currency: 'QAR', symbol: 'ر.ق', code: 'QAR' },
  BH: { name: 'البحرين', nameEn: 'Bahrain', currency: 'BHD', symbol: 'د.ب', code: 'BHD' },
  OM: { name: 'عمان', nameEn: 'Oman', currency: 'OMR', symbol: 'ر.ع.', code: 'OMR' },
  JO: { name: 'الأردن', nameEn: 'Jordan', currency: 'JOD', symbol: 'د.ا', code: 'JOD' },
  LB: { name: 'لبنان', nameEn: 'Lebanon', currency: 'LBP', symbol: 'ل.ل', code: 'LBP' },
  PS: { name: 'فلسطين', nameEn: 'Palestine', currency: 'USD', symbol: '$', code: 'USD' },
  US: { name: 'الولايات المتحدة', nameEn: 'USA', currency: 'USD', symbol: '$', code: 'USD' },
  GB: { name: 'المملكة المتحدة', nameEn: 'UK', currency: 'GBP', symbol: '£', code: 'GBP' },
  DE: { name: 'ألمانيا', nameEn: 'Germany', currency: 'EUR', symbol: '€', code: 'EUR' },
  FR: { name: 'فرنسا', nameEn: 'France', currency: 'EUR', symbol: '€', code: 'EUR' },
  CA: { name: 'كندا', nameEn: 'Canada', currency: 'CAD', symbol: 'C$', code: 'CAD' },
  AU: { name: 'أستراليا', nameEn: 'Australia', currency: 'AUD', symbol: 'A$', code: 'AUD' },
};

// Canonical advertised USD subscription catalog. All non-USD prices have
// been suppressed until a provider-confirmed multi-currency catalog exists.
// Currency selection elsewhere in the app is a display preference, NOT a
// license to present estimated FX conversions as actual checkout prices.
export const SUBSCRIPTION_PLANS_PRICING = {
  USD: {
    free: { monthlyPrice: 0, yearlyPrice: 0 },
    premium: { monthlyPrice: 4.99, yearlyPrice: 39.99 },
    family: { monthlyPrice: 8.99, yearlyPrice: 69.99 },
  },
};

// Subscription Plans Details
export const SUBSCRIPTION_PLANS = {
  free: {
    id: 'free',
    nameAr: 'رفيق الحياة',
    nameEn: 'Life Companion',
    descriptionAr: 'الباقة الأساسية والمثالية للأفراد الذين يبدأون رحلتهم',
    descriptionEn: 'The basic plan perfect for individuals starting their journey',
    features: {
      taskManagement: true,
      goalTracking: true,
      prayerTracker: true,
      basicReminders: true,
      zakatCalculator: true,
      basicWellness: true,
      learningLog: true,
      advancedReminders: false,
      budgetTracker: false,
      aiInsights: false,
      lifeReviews: false,
      familySharing: false,
      sharedBudget: false,
      amanaVault: false,
    },
  },
  premium: {
    id: 'premium',
    nameAr: 'الحياة المتوازنة',
    nameEn: 'Balanced Life',
    descriptionAr: 'باقة مميزة للطموحين الذين يسعون لتعميق التوازن',
    descriptionEn: 'Premium plan for ambitious individuals seeking deeper balance',
    features: {
      taskManagement: true,
      goalTracking: true,
      prayerTracker: true,
      basicReminders: true,
      zakatCalculator: true,
      basicWellness: true,
      learningLog: true,
      advancedReminders: true,
      budgetTracker: true,
      aiInsights: true,
      lifeReviews: true,
      familySharing: false,
      sharedBudget: false,
      amanaVault: false,
    },
  },
  family: {
    id: 'family',
    nameAr: 'أمانة العائلة',
    nameEn: 'Family Amanah',
    descriptionAr: 'باقة شاملة للعائلات الراغبة بالتعاون والتوازن',
    descriptionEn: 'Comprehensive plan for families seeking cooperation and balance',
    features: {
      taskManagement: true,
      goalTracking: true,
      prayerTracker: true,
      basicReminders: true,
      zakatCalculator: true,
      basicWellness: true,
      learningLog: true,
      advancedReminders: true,
      budgetTracker: true,
      aiInsights: true,
      lifeReviews: true,
      familySharing: true,
      sharedBudget: true,
      amanaVault: true,
    },
  },
};

export const FEATURE_DESCRIPTIONS = {
  taskManagement: { ar: 'إدارة المهام الأساسية', en: 'Basic Task Management' },
  goalTracking: { ar: 'تتبع الأهداف', en: 'Goal Tracking' },
  prayerTracker: { ar: 'متتبع الصلاة اليومي', en: 'Daily Prayer Tracker' },
  basicReminders: { ar: 'تذكيرات مهام أساسية', en: 'Basic Task Reminders' },
  zakatCalculator: { ar: 'حاسبة الزكاة', en: 'Zakat Calculator' },
  basicWellness: { ar: 'تتبع الرفاهية الأساسي', en: 'Basic Wellness Tracking' },
  learningLog: { ar: 'سجل التعلم الأساسي', en: 'Basic Learning Log' },
  advancedReminders: { ar: 'تذكيرات متقدمة (قبل ساعة أو يوم)', en: 'Advanced Reminders (1hr or 1day)' },
  budgetTracker: { ar: 'إدارة الميزانية الشخصية', en: 'Personal Budget Tracking' },
  aiInsights: { ar: 'رؤى الذكاء الاصطناعي', en: 'AI Insights & Recommendations' },
  lifeReviews: { ar: 'تقارير شهرية وسنوية', en: 'Monthly & Annual Life Reviews' },
  familySharing: { ar: 'مشاركة عائلية', en: 'Family Sharing' },
  sharedBudget: { ar: 'الميزانية العائلية المشتركة', en: 'Shared Family Budget' },
  amanaVault: { ar: 'أمانة فالت - تخزين آمن للمستندات', en: 'Amana Vault - Secure Document Storage' },
};

export const getCountryByCode = (code) => COUNTRIES_AND_CURRENCIES[code];
export const getPlan = (planId) => SUBSCRIPTION_PLANS[planId];
export const getPricing = (currency) => currency === 'USD' ? SUBSCRIPTION_PLANS_PRICING.USD : null;