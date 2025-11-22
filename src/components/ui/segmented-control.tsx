'use client';

import { motion } from 'framer-motion';

interface SegmentedControlProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SegmentedControl({ options, value, onChange, className = '' }: SegmentedControlProps) {
  const selectedIndex = options.findIndex(option => option.value === value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative inline-flex rounded-xl bg-gray-100 p-1 shadow-inner ${className}`}
    >
      {options.map((option, index) => (
        <motion.button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`relative px-6 py-3 text-sm font-medium rounded-lg transition-all duration-200 z-10 ${
            value === option.value
              ? 'text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {option.label}
        </motion.button>
      ))}
      
      {/* Background indicator */}
      <motion.div
        className="absolute top-1 bottom-1 bg-white rounded-lg shadow-sm border border-gray-200"
        initial={false}
        animate={{
          x: selectedIndex * (100 / options.length) + '%',
          width: `${100 / options.length}%`
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      />
    </motion.div>
  );
}
