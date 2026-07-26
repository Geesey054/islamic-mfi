import { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  iconBg?: string;
  trend?: { value: string; up: boolean };
  small?: boolean;
}

export default function StatCard({ label, value, icon: Icon, iconBg = '#EEEDFE', trend, small }: Props) {
  return (
    <div className="stat-card">
      {Icon && (
        <div className="inline-flex w-9 h-9 rounded-xl items-center justify-center mb-3" style={{ background: iconBg }}>
          <Icon className="w-4 h-4" style={{ color: '#534AB7' }} />
        </div>
      )}
      <p className={small ? 'text-xl font-bold text-ink-1 leading-none' : 'stat-num'}>{value}</p>
      <p className="stat-lbl">{label}</p>
      {trend && (
        <p className={`text-[11px] font-semibold mt-1.5 ${trend.up ? 'text-[#27500A]' : 'text-[#A32D2D]'}`}>
          {trend.up ? '↑' : '↓'} {trend.value}
        </p>
      )}
    </div>
  );
}
