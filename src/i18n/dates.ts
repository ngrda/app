export const NAMES = {
  en: { months: 'January,February,March,April,May,June,July,August,September,October,November,December', days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun' },
  es: { months: 'Enero,Febrero,Marzo,Abril,Mayo,Junio,Julio,Agosto,Septiembre,Octubre,Noviembre,Diciembre', days: 'Lun,Mar,Mié,Jue,Vie,Sáb,Dom' },
};

export function weekLabel(first: Date, last: Date, language: 'en' | 'es') {
  const months = NAMES[language].months.split(',');
  const sameYear = first.getFullYear() === last.getFullYear();
  const year = last.getFullYear();
  if (sameYear && first.getMonth() === last.getMonth()) {
    const range = `${first.getDate()}–${last.getDate()}`;
    const month = months[first.getMonth()];
    return language === 'es' ? `${range} de ${month.toLowerCase()} de ${year}` : `${month} ${range}, ${year}`;
  }
  function short(date: Date, includeYear: boolean) {
    const month = months[date.getMonth()].slice(0, 3);
    const day = date.getDate();
    if (language === 'es') return `${day} ${month.toLowerCase()}${includeYear ? ' ' + date.getFullYear() : ''}`;
    return `${month} ${day}${includeYear ? ', ' + date.getFullYear() : ''}`;
  }
  return `${short(first, !sameYear)} – ${short(last, true)}`;
}
