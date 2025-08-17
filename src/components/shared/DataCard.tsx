import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { type ReactNode } from 'react';

type Props = {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  headerRight?: ReactNode;
  className?: string;
};

export default function DataCard({ title, subtitle, children, headerRight, className }: Props) {
  const isFlexLayout = className?.includes('flex');
  
  return (
    <Card className={className}>
      {(title || subtitle || headerRight) && (
        <CardHeader className="flex flex-row items-start justify-between space-y-0 flex-shrink-0 pb-4">
          <div>
            {title && <CardTitle className="text-base">{title}</CardTitle>}
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {headerRight}
        </CardHeader>
      )}
      <CardContent className={isFlexLayout ? "flex-1 flex flex-col min-h-0 p-0" : ""}>{children}</CardContent>
    </Card>
  );
}
