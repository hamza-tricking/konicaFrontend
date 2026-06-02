/** Maps Arabic messages returned by the availability API to French UI copy. */
const EXACT_MESSAGES: Record<string, string> = {
  'هذا التاريخ متاح في الفترة المطلوبة': 'Cette date est disponible pour la période demandée.',
  'هذا التاريخ غير متاح في الفترة المطلوبة': 'Cette date n’est pas disponible pour la période demandée.',
  'التاريخ متاح': 'La date est disponible.',
  'التاريخ غير متاح': 'La date n’est pas disponible.',
  'جميع الفترات متاحة': 'Toutes les périodes sont disponibles.',
  'بعض الفترات غير متاحة': 'Certaines périodes ne sont pas disponibles.',
  'لا توجد فترات متاحة': 'Aucune période n’est disponible.',
  'يوجد تعارض مع حجز موجود': 'Conflit avec une réservation existante.',
  'هذا التاريخ محجوز في الفترة المطلوبة': 'Cette date est déjà réservée pour la période demandée.',
  'حدث خطأ أثناء التحقق': 'Une erreur s’est produite lors de la vérification.',
  'حدث خطأ أثناء التحقق من التوفر': 'Une erreur s’est produite lors de la vérification de la disponibilité.',
};

const PARTIAL_RULES: { match: RegExp; fr: string }[] = [
  {
    match: /متاح.*الفترة المطلوبة/,
    fr: 'Cette date est disponible pour la période demandée.',
  },
  {
    match: /غير متاح.*الفترة المطلوبة|غير متوفر.*الفترة المطلوبة/,
    fr: 'Cette date n’est pas disponible pour la période demandée.',
  },
  {
    match: /محجوز.*الفترة المطلوبة/,
    fr: 'Cette date est déjà réservée pour la période demandée.',
  },
  {
    match: /تعارض|محجوز/,
    fr: 'Conflit avec une réservation existante.',
  },
];

function normalizeMessage(message: string): string {
  return message.trim().replace(/\s+/g, ' ');
}

export function translateAvailabilityMessage(
  message: string,
  lang: 'fr' | 'ar'
): string {
  if (!message || lang === 'ar') return message;

  const normalized = normalizeMessage(message);
  const exact = EXACT_MESSAGES[normalized];
  if (exact) return exact;

  for (const { match, fr } of PARTIAL_RULES) {
    if (match.test(normalized)) return fr;
  }

  return message;
}

export function translateAvailabilityConflicts<T extends { message?: string }>(
  conflicts: T[] | undefined,
  lang: 'fr' | 'ar'
): T[] | undefined {
  if (!conflicts || lang === 'ar') return conflicts;
  return conflicts.map((conflict) => ({
    ...conflict,
    message: conflict.message
      ? translateAvailabilityMessage(conflict.message, lang)
      : conflict.message,
  }));
}
