'use client';

import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TemplateCardProps {
    label: string;
    isSelected: boolean;
    // This prop is now optional as the click is handled by the parent
    onClick?: () => void;
}

export const TemplateCard = ({ label, isSelected, onClick }: TemplateCardProps) => {
    return (
        <Card
            onClick={onClick}
            className={cn(
                'cursor-pointer transition-all duration-200 ease-in-out hover:shadow-lg hover:border-blue-500',
                isSelected ? 'border-2 border-blue-600 shadow-xl' : 'border'
            )}
        >
            <CardContent className="relative p-4">
                {isSelected && (
                    <div className="absolute top-2 right-2">
                        <CheckCircle className="w-6 h-6 text-white bg-blue-600 rounded-full p-1" />
                    </div>
                )}
                <div className="aspect-[3/4] bg-gray-200 rounded-md flex items-center justify-center">
                    <p className="text-gray-500">{label}</p>
                </div>
            </CardContent>
        </Card>
    );
};
