'use client';

import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, X, HelpCircle } from 'lucide-react';
import { SkillConfirmation, SkillConfirmationState } from '@/types';

interface SkillConfirmationProps {
  skillConfirmations: SkillConfirmation[];
  onConfirmationChange: (skill: string, confirmed: boolean) => void;
  onComplete: () => void;
  onAskMoreQuestions: () => void;
  isLoading?: boolean;
  hasMoreQuestions?: boolean;
}

export function SkillConfirmationComponent({ 
  skillConfirmations, 
  onConfirmationChange, 
  onComplete,
  onAskMoreQuestions,
  isLoading = false,
  hasMoreQuestions = false
}: SkillConfirmationProps) {
  const isComplete = skillConfirmations.every(conf => conf.confirmed !== null);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-500" />
            Skill Confirmation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="h-4 bg-gray-200 rounded animate-pulse"
              />
            ))}
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  if (skillConfirmations.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-500" />
            Skill Confirmation Required
          </CardTitle>
          <p className="text-sm text-gray-600">
            Please confirm if you have experience with these skills mentioned in the job description:
          </p>
        </CardHeader>
        <CardContent>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            {skillConfirmations.map((confirmation, index) => (
              <motion.div
                key={confirmation.skill}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    Do you have experience with <span className="font-semibold text-blue-600">{confirmation.skill}</span>?
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Button
                    variant={confirmation.confirmed === true ? "primary" : "outline"}
                    size="sm"
                    onClick={() => onConfirmationChange(confirmation.skill, true)}
                    className={`flex items-center gap-2 ${
                      confirmation.confirmed === true 
                        ? 'bg-green-500 hover:bg-green-600 text-white' 
                        : 'hover:bg-green-50 hover:border-green-300'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    Yes
                  </Button>
                  <Button
                    variant={confirmation.confirmed === false ? "primary" : "outline"}
                    size="sm"
                    onClick={() => onConfirmationChange(confirmation.skill, false)}
                    className={`flex items-center gap-2 ${
                      confirmation.confirmed === false 
                        ? 'bg-red-500 hover:bg-red-600 text-white' 
                        : 'hover:bg-red-50 hover:border-red-300'
                    }`}
                  >
                    <X className="w-4 h-4" />
                    No
                  </Button>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {isComplete && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 pt-4 border-t border-gray-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-green-600">
                  <Check className="w-5 h-5" />
                  <span className="text-sm font-medium">All current skills confirmed!</span>
                </div>
                <div className="flex items-center gap-2">
                  {hasMoreQuestions && (
                    <Button
                      onClick={onAskMoreQuestions}
                      variant="outline"
                      className="border-blue-300 text-blue-600 hover:bg-blue-50"
                    >
                      Ask More Questions
                    </Button>
                  )}
                  <Button
                    onClick={onComplete}
                    className="bg-blue-500 hover:bg-blue-600 text-white"
                  >
                    Update CV with Confirmed Skills
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {!isComplete && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200"
            >
              <p className="text-sm text-blue-700">
                Please confirm all skills above to update your CV with the additional information.
              </p>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
