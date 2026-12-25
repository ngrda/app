export const NAMES = {
  en: { months: 'January,February,March,April,May,June,July,August,September,October,November,December', days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun' },
  es: { months: 'Enero,Febrero,Marzo,Abril,Mayo,Junio,Julio,Agosto,Septiembre,Octubre,Noviembre,Diciembre', days: 'Lun,Mar,Mié,Jue,Vie,Sáb,Dom' },
};

export function weekLabel(first: Date, last: Date, language: 'en' | 'es') {
  return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short', year: 'numeric' }).formatRange(first, last);
}
