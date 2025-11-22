'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Button } from '@/components/ui/button';
import { ClearButton } from '@/components/ui/clear-button';
import { motion } from 'framer-motion';
import { Globe, FileText, Loader2 } from 'lucide-react';
import { geminiService } from '@/lib/gemini';

interface CompanyGoalsInputProps {
  value: string;
  onChange: (value: string) => void;
  mode: 'manual' | 'link';
  onModeChange: (mode: 'manual' | 'link') => void;
  linkValue: string;
  onLinkChange: (value: string) => void;
  error?: string;
}

export function CompanyGoalsInput({
  value,
  onChange,
  mode,
  onModeChange,
  linkValue,
  onLinkChange,
  error
}: CompanyGoalsInputProps) {
  const [isScraping, setIsScraping] = useState(false);

  const handleScrapeCompany = async () => {
    if (!linkValue.trim()) return;
    
    setIsScraping(true);
    try {
      const companyInfo = await geminiService.scrapeCompanyInfo(linkValue);
      const goalsText = `${companyInfo.name}\n\nMission: ${companyInfo.mission}\n\nGoals: ${companyInfo.goals}\n\nValues: ${companyInfo.values.join(', ')}`;
      onChange(goalsText);
    } catch (error) {
      console.error('Error scraping company info:', error);
      // You might want to show a toast notification here
    } finally {
      setIsScraping(false);
    }
  };

  const handleClear = () => {
    onChange('');
    onLinkChange('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: 0.3 }}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-4">
          Company Information
        </label>
        <div className="flex justify-center">
          <SegmentedControl
            options={[
              { value: 'manual', label: '📝 Manual Entry' },
              { value: 'link', label: '🌐 Website Link' }
            ]}
            value={mode}
            onChange={(value) => onModeChange(value as 'manual' | 'link')}
            className="w-full max-w-md"
          />
        </div>
      </div>

      {mode === 'manual' ? (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-3"
        >
          <div className="relative">
            <Textarea
              placeholder="Enter the company's goals/mission statement here..."
              value={value}
              onChange={(e) => onChange(e.target.value)}
              rows={10}
              error={error}
              className="min-h-[250px] w-full pr-12"
            />
            
            {/* Clear button positioned in top-right corner */}
            <div className="absolute top-2 right-3 z-10">
              <ClearButton
                onClear={handleClear}
                disabled={!value && !linkValue}
                size="md"
              />
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200"
          >
            <FileText className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-blue-800">
              Describe the company&apos;s mission, values, goals, and what they&apos;re looking for in candidates.
            </p>
          </motion.div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-4"
        >
          <div className="space-y-3">
            <Input
              placeholder="https://company-website.com"
              value={linkValue}
              onChange={(e) => onLinkChange(e.target.value)}
              type="url"
            />
            <Button
              onClick={handleScrapeCompany}
              disabled={!linkValue.trim() || isScraping}
              loading={isScraping}
              className="w-full"
              size="lg"
            >
              {isScraping ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing Website...
                </>
              ) : (
                <>
                  <Globe className="w-4 h-4 mr-2" />
                  Extract Company Information
                </>
              )}
            </Button>
          </div>
          
          {value && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <Textarea
                label="Extracted Information"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                rows={10}
                className="min-h-[250px] w-full"
              />
            </motion.div>
          )}
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="flex items-start gap-2 p-3 bg-green-50 rounded-lg border border-green-200"
          >
            <Globe className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-green-800">
              AI will analyze the company&apos;s website to extract mission, values, and goals information.
            </p>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
