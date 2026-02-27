
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const OrderForm = ({ onOrderChange }) => {
  const [order, setOrder] = useState({ cost: '', deliveryDate: '', notes: '' });

  const handleChange = (field, value) => {
    const updated = { ...order, [field]: value };
    setOrder(updated);
    if (onOrderChange) onOrderChange(updated);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground">Costo Total (MXN)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              type="number"
              placeholder="0.00"
              value={order.cost}
              onChange={(e) => handleChange('cost', e.target.value)}
              className="pl-8 bg-background border-border/50 text-foreground"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground">Fecha de Entrega Promesa</label>
          <Input
            type="date"
            value={order.deliveryDate}
            onChange={(e) => handleChange('deliveryDate', e.target.value)}
            className="bg-background border-border/50 text-foreground"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground">Notas Adicionales (Laboratorio)</label>
        <Textarea
          placeholder="Especificaciones de armazón, tipo de mica, tratamientos..."
          value={order.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          className="bg-background border-border/50 text-foreground min-h-[100px] resize-y"
        />
      </div>
    </div>
  );
};

export default OrderForm;
