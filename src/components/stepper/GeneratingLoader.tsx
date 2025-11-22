'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const messages = [
    'Analyzing your profile and job description...',
    'Researching the company...',
    'Tailoring your CV to match the company culture...',
    'Crafting the perfect cover letter...',
    'Finalizing the analysis...',
];

export const GeneratingLoader = () => {
    const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentMessageIndex((prevIndex) => (prevIndex + 1) % messages.length);
        }, 2500); // Change message every 2.5 seconds

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="text-center p-8">
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-16 h-16 mx-auto border-4 border-t-blue-600 border-gray-200 rounded-full"
            />
            <h2 className="mt-6 text-xl font-semibold text-gray-800">Generating Your Documents...</h2>
            <motion.p
                key={currentMessageIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mt-2 text-gray-600"
            >
                {messages[currentMessageIndex]}
            </motion.p>
        </div>
    );
};

