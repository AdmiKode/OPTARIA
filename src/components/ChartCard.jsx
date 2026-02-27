
import React from 'react';

const ChartCard = ({ title, children, variant = "dark", className = "" }) => {
  const variantClass =
    variant === "light"
      ? "optaria-card-light text-[#0e1434]"
      : "optaria-glass-soft text-foreground";

  return (
    <div className={`rounded-2xl p-6 flex flex-col h-full transition-colors duration-300 ${variantClass} ${className}`}>
      <h3 className={`text-lg font-semibold mb-4 tracking-tight ${variant === "light" ? "text-[#0e1434]" : "text-foreground"}`}>
        {title}
      </h3>
      <div className="flex-1 flex flex-col w-full min-h-[250px] relative">
        {children}
      </div>
    </div>
  );
};

export default ChartCard;
