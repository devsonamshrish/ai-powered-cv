'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, Target, Star } from 'lucide-react';

interface CVMatchingRatingProps {
  score: number;
  reason: string;
  isLoading?: boolean;
}

export function CVMatchingRating({ score, reason, isLoading = false }: CVMatchingRatingProps) {
  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full"
      >
        <Card className="bg-gradient-to-r from-gray-100 to-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-300 rounded-full animate-pulse" />
                <div className="space-y-2">
                  <div className="h-4 bg-gray-300 rounded animate-pulse w-32" />
                  <div className="h-3 bg-gray-300 rounded animate-pulse w-48" />
                </div>
              </div>
              <div className="h-6 bg-gray-300 rounded animate-pulse w-16" />
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  if (!score && !reason) {
    return null;
  }

  // Ensure score is between 0 and 100
  const normalizedScore = Math.max(0, Math.min(100, score));
  
  // Calculate position on the gradient bar (0-100%)
  const barPosition = normalizedScore;
  
  // Get color based on score
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    if (score >= 40) return 'Fair Match';
    return 'Room for Growth';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <Star className="w-5 h-5" />;
    if (score >= 60) return <TrendingUp className="w-5 h-5" />;
    return <Target className="w-5 h-5" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <Card className="bg-gradient-to-r from-red-50 via-orange-50 to-green-50 border-2 border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-full ${getScoreColor(normalizedScore)} bg-white shadow-sm`}>
                {getScoreIcon(normalizedScore)}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  CV Match Rating
                </h3>
                <p className="text-sm text-gray-600">
                  {getScoreLabel(normalizedScore)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-3xl font-bold ${getScoreColor(normalizedScore)}`}>
                {normalizedScore}%
              </div>
              <p className="text-sm text-gray-500">Match Score</p>
            </div>
          </div>

          {/* Gradient Rating Bar */}
          <div className="relative mb-4">
            <div className="h-4 bg-gradient-to-r from-red-500 via-orange-500 to-green-500 rounded-full shadow-inner">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${barPosition}%` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="h-full bg-white bg-opacity-30 rounded-full relative"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.5, duration: 0.3 }}
                  className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full shadow-lg border-2 border-gray-300 flex items-center justify-center"
                >
                  <div className="w-2 h-2 bg-gray-600 rounded-full" />
                </motion.div>
              </motion.div>
            </div>
            
            {/* Score markers */}
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Motivational reason */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="p-4 bg-white bg-opacity-60 rounded-lg border border-gray-200"
          >
            <p className="text-sm text-gray-700 leading-relaxed">
              {reason}
            </p>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

