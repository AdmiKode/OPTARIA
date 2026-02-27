
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';

const RxForm = ({ onPrescriptionChange }) => {
  const [prescription, setPrescription] = useState({
    od: { sphere: '', cylinder: '', axis: '', addition: '' },
    oi: { sphere: '', cylinder: '', axis: '', addition: '' }
  });

  const handleChange = (eye, field, value) => {
    const updated = {
      ...prescription,
      [eye]: { ...prescription[eye], [field]: value }
    };
    setPrescription(updated);
    if (onPrescriptionChange) onPrescriptionChange(updated);
  };

  const EyeFields = ({ eye, label, bgColor }) => (
    <div className={`p-4 rounded-lg border border-border/50 ${bgColor}`}>
      <h4 className="font-bold text-foreground mb-4 flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${eye === 'od' ? 'bg-blue-500' : 'bg-green-500'}`} />
        {label}
      </h4>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Esfera</label>
          <Input
            type="text"
            placeholder="0.00"
            value={prescription[eye].sphere}
            onChange={(e) => handleChange(eye, 'sphere', e.target.value)}
            className="bg-background border-border/50 text-foreground text-center"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cilindro</label>
          <Input
            type="text"
            placeholder="0.00"
            value={prescription[eye].cylinder}
            onChange={(e) => handleChange(eye, 'cylinder', e.target.value)}
            className="bg-background border-border/50 text-foreground text-center"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Eje</label>
          <Input
            type="text"
            placeholder="0°"
            value={prescription[eye].axis}
            onChange={(e) => handleChange(eye, 'axis', e.target.value)}
            className="bg-background border-border/50 text-foreground text-center"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Adición</label>
          <Input
            type="text"
            placeholder="+0.00"
            value={prescription[eye].addition}
            onChange={(e) => handleChange(eye, 'addition', e.target.value)}
            className="bg-background border-border/50 text-foreground text-center"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <EyeFields eye="od" label="Ojo Derecho (OD)" bgColor="bg-blue-500/5 dark:bg-blue-900/10" />
      <EyeFields eye="oi" label="Ojo Izquierdo (OI)" bgColor="bg-green-500/5 dark:bg-green-900/10" />
    </div>
  );
};

export default RxForm;
