
import React, { useMemo, useState } from 'react';
import { Search, Plus, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { apiFetch } from '@/lib/apiClient';

const PatientSearchCreate = ({ onPatientSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    let mounted = true;
    setLoading(true);
    apiFetch('/api/patients')
      .then((r) => mounted && setPatients(r.patients || []))
      .catch((e) => toast({ title: 'Error', description: e.message || 'No se pudo cargar pacientes' }))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [toast]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return patients
      .filter((p) => String(p.full_name || '').toLowerCase().includes(q) || String(p.phone || '').includes(q))
      .slice(0, 8);
  }, [patients, searchTerm]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por nombre o teléfono..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && filtered[0] && onPatientSelect?.(filtered[0])}
            className="pl-10 bg-background border-border/50 text-foreground w-full"
          />
        </div>
        <Button
          onClick={() => {
            if (!filtered[0]) return toast({ title: 'Busca un paciente', description: 'Escribe un nombre o teléfono.' });
            onPatientSelect?.(filtered[0]);
          }}
          variant="secondary"
          className="sm:w-auto"
          disabled={loading}
        >
          Seleccionar
        </Button>
      </div>

      {searchTerm.trim() && (
        <div className="bg-background border border-border/50 rounded-lg p-2">
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-sm text-muted-foreground">
              {loading ? 'Cargando…' : 'Sin resultados'}
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {filtered.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onPatientSelect?.(p)}
                  className="w-full text-left px-3 py-2 hover:bg-muted/10 rounded-md"
                >
                  <div className="text-sm font-semibold text-foreground">{p.full_name}</div>
                  <div className="text-xs text-muted-foreground">{p.phone || '—'}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PatientSearchCreate;
