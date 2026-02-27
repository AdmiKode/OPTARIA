
import React from 'react';

const KPICard = ({ title, value, icon: Icon, delta, watermark }) => {
  const watermarkText = watermark ?? value;

  return (
    <div className="relative optaria-glass-soft rounded-2xl p-6 overflow-hidden">
      <div className="absolute right-4 top-2 text-7xl md:text-8xl font-semibold text-white/5 select-none leading-none">
        {watermarkText}
      </div>

      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-foreground/70 font-medium leading-tight">
            {title}
          </p>
          <div className="mt-3 flex items-end gap-3">
            <p className="text-4xl md:text-5xl font-semibold text-foreground tracking-tight">
              {value}
            </p>
            {delta && (
              <span className="text-sm font-medium text-primary">
                {delta}
              </span>
            )}
          </div>
        </div>

        <div className="w-11 h-11 rounded-2xl bg-white/5 ring-1 ring-border/50 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </div>
    </div>
  );
};

export default KPICard;
