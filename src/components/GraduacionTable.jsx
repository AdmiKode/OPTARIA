
import React from 'react';

const GraduacionTable = ({ initialData, onChange }) => {
  const columns = ['SPH', 'CYL', 'EJE', 'ADD', 'D.I'];
  const rows = [
    { id: 'od', label: 'O.D (Derecho)' },
    { id: 'oi', label: 'O.I (Izquierdo)' }
  ];

  const handleInputChange = (eye, field, value) => {
    // Basic validation to allow numbers, decimals and minus signs
    if (value === '' || /^-?\d*\.?\d*$/.test(value)) {
      onChange(eye, field, value);
    }
  };

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-border shadow-sm bg-card">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-muted/50 border-b border-border">
            <th className="p-4 font-semibold text-muted-foreground w-1/4">Ojo</th>
            {columns.map(col => (
              <th key={col} className="p-4 font-semibold text-muted-foreground text-center">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={row.id} className={`group transition-colors duration-200 hover:bg-muted/20 ${idx === 0 ? 'border-b border-border' : ''}`}>
              <td className="p-4 font-bold text-foreground whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${row.id === 'od' ? 'bg-blue-500' : 'bg-green-500'}`} />
                  {row.label}
                </div>
              </td>
              {columns.map(col => {
                const key = col.toLowerCase();
                return (
                  <td key={col} className="p-2">
                    <input
                      type="text"
                      className="w-full bg-background border border-transparent group-hover:border-border focus:border-accent rounded-md py-2 px-1 text-center text-foreground outline-none transition-all shadow-sm"
                      placeholder="0.00"
                      value={initialData[row.id]?.[key] || ''}
                      onChange={(e) => handleInputChange(row.id, key, e.target.value)}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default GraduacionTable;
