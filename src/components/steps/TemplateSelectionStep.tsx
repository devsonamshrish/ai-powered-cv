'use client';

import { useCvBuilderState } from '@/context/CvBuilderContext';
import { StepNavigation } from '../stepper/StepNavigation';
import { TemplateCard } from './TemplateCard';
import { motion } from 'framer-motion';

const templates = [
    { id: 'classic', name: 'Classic' },
    { id: 'modern', name: 'Modern' },
    { id: 'creative', name: 'Creative' },
] as const;

type TemplateId = typeof templates[number]['id'];

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
        },
    },
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
};

const TemplateSelectionStep = () => {
    const { selectedTemplate, setSelectedTemplate } = useCvBuilderState();

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800">Choose Your Style</h2>
            <p className="text-gray-600 mt-2">Select a template to define the look and feel of your CV.</p>

            <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-8"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {templates.map((template) => (
                    <motion.div
                        key={template.id}
                        variants={itemVariants}
                        onClick={() => setSelectedTemplate(template.id)}
                    >
                        <TemplateCard
                            label={template.name}
                            isSelected={selectedTemplate === template.id}
                        />
                    </motion.div>
                ))}
            </motion.div>

            <StepNavigation disableNext={!selectedTemplate} />
        </div>
    );
};

export default TemplateSelectionStep;
