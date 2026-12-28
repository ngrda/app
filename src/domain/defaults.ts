const DEFAULTS = [
  ['Morning', 'Mañana', '06:00', '14:00', 0, '#FFD600', 'sun', 'work'],
  ['Afternoon', 'Tarde', '14:00', '22:00', 0, '#FF3B30', 'sunset', 'work'],
  ['Night', 'Noche', '22:00', '06:00', 0, '#1A3FE0', 'moon', 'work'],
  ['Morning & Afternoon', 'Mañana y Tarde', '06:00', '22:00', 30, '#FF4FA3', 'briefcase', 'work'],
  ['Off', 'Libre', '', '', 0, '#2ECC71', 'home', 'off'],
  ['Vacation', 'Vacaciones', '', '', 0, '#8890A6', 'palm', 'vacation'],
  ['Extra', 'Extra', '', '', 0, '#AA00FF', 'zap', 'extra'],
] as const;

export function defaultTypes(language: 'en' | 'es', newId: () => string) {
  return DEFAULTS.map(([en, es, start, end, breakMins, color, icon, category]) => ({
    id: newId(), name: language === 'es' ? es : en, start, end, breakMins, color, icon,
    isWork: category === 'work' || category === 'extra',
    isExtra: category === 'extra', isVacation: category === 'vacation',
  }));
}
