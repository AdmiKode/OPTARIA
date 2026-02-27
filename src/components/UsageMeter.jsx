
import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const UsageMeter = ({ current, total, patientName }) => {
  const percentage = (current / total) * 100;
  const isLow = percentage < 20;

  return (
    <div className={`glassmorphism rounded-xl p-6 space-y-4 ${isLow ? 'border-2 border-destructive' : ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Expedientes Disponibles</h3>
          {patientName && (
            <p className="text-sm text-muted-foreground mt-1">{patientName}</p>
          )}
        </div>
        {isLow && (
          <AlertCircle className="w-5 h-5 text-destructive" />
        )}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-baseline">
          <span className="text-3xl font-bold text-foreground">{current}</span>
          <span className="text-sm text-muted-foreground">de {total} consultas</span>
        </div>
        
        <Progress 
          value={percentage} 
          className="h-3"
          indicatorClassName={isLow ? 'bg-destructive' : 'bg-accent'}
        />
        
        {isLow && (
          <p className="text-sm text-destructive font-medium mt-2">
            Expedientes casi agotados. Considere adquirir más consultas.
          </p>
        )}
      </div>
    </div>
  );
};

export default UsageMeter;
