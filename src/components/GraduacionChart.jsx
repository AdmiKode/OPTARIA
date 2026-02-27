
import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

const GraduacionChart = ({ data }) => {
  // Ensure data exists, fallback if empty
  const chartData = data && data.length > 0 ? data : [
    { year: '2023', sph: -1.00, cyl: -0.50 },
    { year: '2024', sph: -1.25, cyl: -0.50 },
    { year: '2025', sph: -1.50, cyl: -0.75 },
    { year: '2026', sph: -1.75, cyl: -1.00 },
  ];

  return (
    <div className="w-full h-[300px] mt-6">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="opacity-10" />
          <XAxis 
            dataKey="year" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: 'currentColor', opacity: 0.6 }} 
            dy={10} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: 'currentColor', opacity: 0.6 }} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--foreground)' }}
          />
          <Legend verticalAlign="top" height={36} />
          <Line 
            type="monotone" 
            name="Esfera (SPH)"
            dataKey="sph" 
            stroke="#B8822E" 
            strokeWidth={3} 
            dot={{ r: 4, fill: '#B8822E', strokeWidth: 2, stroke: 'var(--card)' }} 
            activeDot={{ r: 6 }} 
          />
          <Line 
            type="monotone" 
            name="Cilindro (CYL)"
            dataKey="cyl" 
            stroke="#42566E" 
            strokeWidth={3} 
            dot={{ r: 4, fill: '#42566E', strokeWidth: 2, stroke: 'var(--card)' }} 
            activeDot={{ r: 6 }} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GraduacionChart;
