import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface Props {
  title: string;
  sub?: string;
  back?: string;
  actions?: React.ReactNode;
}

export default function PageHeader({ title, sub, back, actions }: Props) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        {back && (
          <Link href={back}
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-border-1 bg-white hover:bg-surface-3 transition-colors shadow-xs">
            <ArrowLeft className="w-4 h-4 text-ink-2" />
          </Link>
        )}
        <div>
          <h1 className="page-title">{title}</h1>
          {sub && <p className="page-sub">{sub}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
