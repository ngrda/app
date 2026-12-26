const DEFAULTS = [
  ['Morning', 'Mañana', '06:00', '14:00', 0, '#FFD600', 'sun', true],
  ['Afternoon', 'Tarde', '14:00', '22:00', 0, '#FF3B30', 'sunset', true],
  ['Night', 'Noche', '22:00', '06:00', 0, '#1A3FE0', 'moon', true],
  ['Morning & Afternoon', 'Mañana y Tarde', '06:00', '22:00', 30, '#FF4FA3', 'briefcase', true],
  ['Off', 'Libre', '', '', 0, '#2ECC71', 'home', false],
  ['Vacation', 'Vacaciones', '', '', 0, '#8890A6', 'palm', false],
  ['Extra', 'Extra', '', '', 0, '#AA00FF', 'zap', true],
] as const;

export function defaultTypes(language: 'en' | 'es', newId: () => string) {
  return DEFAULTS.map(([en, es, start, end, breakMins, color, icon, isWork]) => ({
    id: newId(), name: language === 'es' ? es : en, start, end, breakMins, color, icon, isWork,
  }));
}
