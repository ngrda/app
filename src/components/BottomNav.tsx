import { AddIcon, DayIcon, ListIcon, MonthIcon, WeekIcon } from './icons';

const TABS = [
  { id: 'list', Icon: ListIcon },
  { id: 'day', Icon: DayIcon },
  { id: 'week', Icon: WeekIcon },
  { id: 'month', Icon: MonthIcon },
  { id: 'add', Icon: AddIcon },
] as const;

export type Tab = (typeof TABS)[number]['id'];

interface Props {
  labels: Record<Tab, string>;
  activeTab: Tab;
  onSelect: (tab: Tab) => void;
}

export function BottomNav({ labels, activeTab, onSelect }: Props) {
  return (
    <nav className="bottomnav">
      {TABS.map(({ id, Icon }) => (
        <button key={id} className={id === activeTab ? 'navbtn active' : 'navbtn'} onClick={() => onSelect(id)}>
          <Icon />
          <span className="navlabel">{labels[id]}</span>
          <span className="navdot" />
        </button>
      ))}
    </nav>
  );
}
