'use client';

import { motion } from 'framer-motion';

interface ClearButtonProps {
  onClear: () => void;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ClearButton({ 
  onClear, 
  disabled = false, 
  className = '',
  size = 'md'
}: ClearButtonProps) {
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  return (
    <motion.button
      type="button"
      onClick={onClear}
      disabled={disabled}
      className={`
        flex items-center justify-center rounded-md font-medium
        bg-red-500 hover:bg-red-600 text-white
        transition-all duration-200 ease-in-out
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md'}
        ${sizeClasses[size]}
        ${className}
      `}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      title="Clear content"
    >
      Clear
    </motion.button>
  );
}
