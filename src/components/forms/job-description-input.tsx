'use client';

import { Textarea } from '@/components/ui/textarea';
import { ClearButton } from '@/components/ui/clear-button';
import { motion } from 'framer-motion';

interface JobDescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function JobDescriptionInput({ value, onChange, error }: JobDescriptionInputProps) {
  const handleClear = () => {
    onChange('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
    >
      <div className="relative">
        <Textarea
          label="Job Description"
          placeholder="Paste the full job description here"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={15}
          error={error}
          className="min-h-[400px] w-full pr-12"
        />
        
        {/* Clear button positioned in top-right corner */}
        <div className="absolute top-8 right-3 z-10">
          <ClearButton
            onClear={handleClear}
            disabled={!value}
            size="md"
          />
        </div>
      </div>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-2 text-sm text-gray-500"
      >
        Copy and paste the complete job posting including requirements, responsibilities, and qualifications.
      </motion.p>
    </motion.div>
  );
}
