import { AddIcon, DayIcon, ListIcon, MonthIcon, WeekIcon } from './icons';

const TABS = [
  { id: 'list', label: 'Lista', Icon: ListIcon },
  { id: 'day', label: 'Día', Icon: DayIcon },
  { id: 'week', label: 'Semana', Icon: WeekIcon },
  { id: 'month', label: 'Mes', Icon: MonthIcon },
  { id: 'add', label: 'Añadir', Icon: AddIcon },
] as const;

export type Tab = (typeof TABS)[number]['id'];

interface Props {
  activeTab: Tab;
  onSelect: (tab: Tab) => void;
}

export function BottomNav({ activeTab, onSelect }: Props) {
  return (
    <nav className="bottomnav">
      {TABS.map(({ id, label, Icon }) => (
        <button key={id} className={id === activeTab ? 'navbtn active' : 'navbtn'} onClick={() => onSelect(id)}>
          <Icon />
          <span className="navlabel">{label}</span>
          <span className="navdot" />
        </button>
      ))}
    </nav>
  );
}
