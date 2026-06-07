import { cn } from "@/lib/utils";
import { ArrowUp, ArrowDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: { value: number; isPositive: boolean };
  description?: string;
  className?: string;
}

export function StatCard({ title, value, icon, trend, description, className }: StatCardProps) {
  return (
    <Card className={cn("hover:border-border-strong transition-all duration-200 hover:shadow-md", className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider truncate">{title}</p>
            <p className="text-[28px] font-bold text-text-primary mt-1.5 tracking-tight leading-tight">{value}</p>
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                {trend.isPositive ? (
                  <ArrowUp className="w-3.5 h-3.5 text-green" />
                ) : (
                  <ArrowDown className="w-3.5 h-3.5 text-red" />
                )}
                <span
                  className={cn(
                    "text-xs font-semibold",
                    trend.isPositive ? "text-green" : "text-red"
                  )}
                >
                  {trend.value}%
                </span>
                {description && (
                  <span className="text-xs text-text-muted ml-1">{description}</span>
                )}
              </div>
            )}
          </div>
          <div className="w-10 h-10 rounded-xl bg-blurple-bg flex items-center justify-center flex-shrink-0">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
