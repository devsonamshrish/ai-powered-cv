'use client';

import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Lightbulb, TrendingUp, AlertCircle, Zap, Target, Mountain } from 'lucide-react';
import { SkillSuggestions as SkillSuggestionsType, SkillConfirmation } from '@/types';
import { SkillConfirmationComponent } from './skill-confirmation';

interface SkillSuggestionsProps {
  skillSuggestions: SkillSuggestionsType;
  missingSkills: string[];
  skillConfirmationRequired: string[];
  skillConfirmations: SkillConfirmation[];
  onConfirmationChange: (skill: string, confirmed: boolean) => void;
  onConfirmationComplete: () => void;
  onAskMoreQuestions: () => void;
  hasMoreQuestions: boolean;
  isLoading?: boolean;
}

export function SkillSuggestions({ 
  skillSuggestions, 
  missingSkills, 
  skillConfirmationRequired,
  skillConfirmations,
  onConfirmationChange,
  onConfirmationComplete,
  onAskMoreQuestions,
  hasMoreQuestions,
  isLoading = false 
}: SkillSuggestionsProps) {
  // Provide default values to prevent undefined errors
  const safeSkillSuggestions = skillSuggestions || {
    quickLearning: [],
    intermediate: [],
    extreme: []
  };
  
  const safeMissingSkills = missingSkills || [];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            Skill Suggestions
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

  const hasAnySuggestions = safeSkillSuggestions.quickLearning.length > 0 || 
                           safeSkillSuggestions.intermediate.length > 0 || 
                           safeSkillSuggestions.extreme.length > 0;

  if (!hasAnySuggestions && safeMissingSkills.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            Skill Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-gray-500 py-8"
          >
            <Lightbulb className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>Skill suggestions will appear here</p>
            <p className="text-sm mt-2">Generate a CV to see personalized recommendations</p>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      {/* Skill Confirmation Component */}
      {skillConfirmationRequired.length > 0 && (
        <SkillConfirmationComponent
          skillConfirmations={skillConfirmations}
          onConfirmationChange={onConfirmationChange}
          onComplete={onConfirmationComplete}
          onAskMoreQuestions={onAskMoreQuestions}
          hasMoreQuestions={hasMoreQuestions}
          isLoading={isLoading}
        />
      )}
      {/* Quick Learning Skills */}
      {safeSkillSuggestions.quickLearning.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-green-500" />
              Quick Learning Skills
            </CardTitle>
            <p className="text-sm text-gray-600">Skills you can learn quickly based on your existing abilities</p>
          </CardHeader>
          <CardContent>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-2"
            >
              {safeSkillSuggestions.quickLearning.map((skill, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200"
                >
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm text-green-800">{skill}</span>
                </motion.div>
              ))}
            </motion.div>
          </CardContent>
        </Card>
      )}

      {/* Intermediate Skills */}
      {safeSkillSuggestions.intermediate.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-500" />
              Intermediate Skills
            </CardTitle>
            <p className="text-sm text-gray-600">Skills that require moderate effort and dedicated study</p>
          </CardHeader>
          <CardContent>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="space-y-2"
            >
              {safeSkillSuggestions.intermediate.map((skill, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200"
                >
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <span className="text-sm text-blue-800">{skill}</span>
                </motion.div>
              ))}
            </motion.div>
          </CardContent>
        </Card>
      )}

      {/* Extreme Skills */}
      {safeSkillSuggestions.extreme.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mountain className="w-5 h-5 text-purple-500" />
              Extreme Skills
            </CardTitle>
            <p className="text-sm text-gray-600">Completely new fields requiring significant dedication and time</p>
          </CardHeader>
          <CardContent>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="space-y-2"
            >
              {safeSkillSuggestions.extreme.map((skill, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg border border-purple-200"
                >
                  <div className="w-2 h-2 bg-purple-500 rounded-full" />
                  <span className="text-sm text-purple-800">{skill}</span>
                </motion.div>
              ))}
            </motion.div>
          </CardContent>
        </Card>
      )}

      {safeMissingSkills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              Missing Skills from Job Description
            </CardTitle>
          </CardHeader>
          <CardContent>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="space-y-2"
            >
              {safeMissingSkills.map((skill, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg border border-orange-200"
                >
                  <div className="w-2 h-2 bg-orange-500 rounded-full" />
                  <span className="text-sm text-orange-800">{skill}</span>
                </motion.div>
              ))}
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-3 text-xs text-orange-600"
            >
              These skills are mentioned in the job description but not in your current skill set.
            </motion.p>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
