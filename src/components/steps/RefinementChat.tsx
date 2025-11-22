'use client';

import { useState } from 'react';
import { useCvBuilderState } from '@/context/CvBuilderContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { RefineContentRequest, RefineContentResponse } from '@/types/api';

interface Message {
    type: 'user' | 'assistant';
    text: string;
}

export const RefinementChat = () => {
    const { generatedResult, updateGeneratedResult } = useCvBuilderState();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSendMessage = async () => {
        if (!inputValue.trim() || !generatedResult.cvContent || !generatedResult.coverLetterContent) return;

        const userMessage: Message = { type: 'user', text: inputValue };
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);

        try {
            const requestBody: RefineContentRequest = {
                currentCvContent: generatedResult.cvContent,
                currentCoverLetterContent: generatedResult.coverLetterContent,
                userInstruction: inputValue,
            };

            const response = await fetch('/api/refine-content', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                throw new Error('Failed to get a response from the AI assistant.');
            }

            const data: RefineContentResponse = await response.json();

            updateGeneratedResult({
                cvContent: data.updatedCvContent,
                coverLetterContent: data.updatedCoverLetterContent,
            });

            const assistantMessage: Message = { type: 'assistant', text: "I've updated the documents with your request." };
            setMessages(prev => [...prev, assistantMessage]);

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'An error occurred.';
            const assistantMessage: Message = { type: 'assistant', text: `Sorry, I couldn't make that change. ${errorMessage}` };
            setMessages(prev => [...prev, assistantMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Bot className="w-5 h-5" /> AI Assistant</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-48 overflow-y-auto p-4 border rounded-md space-y-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex items-start gap-2 ${msg.type === 'user' ? 'justify-end' : ''}`}>
                            {msg.type === 'assistant' && <User className="w-5 h-5 text-blue-600" />}
                            <div className={`rounded-lg p-3 text-sm ${msg.type === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
                                {msg.text}
                            </div>
                            {msg.type === 'user' && <User className="w-5 h-5" />}
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex items-start gap-2">
                            <Bot className="w-5 h-5 text-blue-600" />
                            <div className="rounded-lg p-3 text-sm bg-gray-100 flex items-center">
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                <span>Thinking...</span>
                            </div>
                        </div>
                    )}
                </div>
                <div className="mt-4 flex gap-2">
                    <Input
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="e.g., Make the summary more professional"
                        disabled={isLoading}
                    />
                    <Button onClick={handleSendMessage} disabled={isLoading}>
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};

