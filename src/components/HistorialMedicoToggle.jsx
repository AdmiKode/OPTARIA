
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const HistorialMedicoToggle = ({ condition, isActive, notes, onToggle, onNotesChange }) => {
  return (
    <div className={`p-4 rounded-xl border transition-all duration-300 ${isActive ? 'bg-card border-accent shadow-md' : 'bg-background border-border shadow-sm hover:shadow-md'}`}>
      <div className="flex items-center justify-between cursor-pointer" onClick={() => onToggle(!isActive)}>
        <span className="font-semibold text-foreground">{condition}</span>
        
        {/* Elegant Custom Toggle Switch */}
        <div className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out ${isActive ? 'bg-accent' : 'bg-muted'}`}>
          <div className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform duration-300 ease-in-out ${isActive ? 'translate-x-6' : 'translate-x-0'}`} />
        </div>
      </div>

      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ height: 0, opacity: 0, marginTop: 0 }}
            animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            className="overflow-hidden"
          >
            <textarea
              className="w-full bg-background border border-border rounded-lg p-3 text-sm text-foreground focus:ring-1 focus:ring-accent outline-none resize-y min-h-[80px]"
              placeholder={`Detalles adicionales sobre ${condition.toLowerCase()}...`}
              value={notes || ''}
              onChange={(e) => onNotesChange(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HistorialMedicoToggle;
