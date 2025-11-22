import { StructuredCv } from '@/types/cv';
import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Globe } from 'lucide-react';

interface TemplateProps {
    cvData: StructuredCv;
    profilePictureUrl: string | null;
}

export const ModernTemplate = ({ cvData, profilePictureUrl }: TemplateProps) => {
    const { personalInfo, summary, experience, education, skills } = cvData;

    return (
        <div className="bg-white flex w-[210mm] h-[297mm] font-sans" style={{ backgroundColor: '#ffffff' }}>
            {/* Left Column (Sidebar) */}
            <aside className="w-1/3 bg-gray-800 text-white p-6">
                {profilePictureUrl && (
                    <img src={profilePictureUrl} alt={personalInfo.name} className="w-32 h-32 rounded-full mx-auto mb-6 border-4 border-white" />
                )}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold tracking-tight">{personalInfo.name}</h1>
                </div>

                <section className="mb-6">
                    <h2 className="text-lg font-semibold uppercase tracking-wider border-b-2 border-blue-400 pb-2 mb-3">Contact</h2>
                    <ul className="space-y-3 text-sm">
                        <li className="flex items-center gap-2"><Mail size={16} /> {personalInfo.email}</li>
                        <li className="flex items-center gap-2"><Phone size={16} /> {personalInfo.phone}</li>
                        <li className="flex items-center gap-2"><MapPin size={16} /> {personalInfo.location}</li>
                        {personalInfo.linkedin && (
                            <li className="flex items-center gap-2"><Linkedin size={16} /> <a href={personalInfo.linkedin} className="hover:underline">LinkedIn</a></li>
                        )}
                        {personalInfo.website && (
                            <li className="flex items-center gap-2"><Globe size={16} /> <a href={personalInfo.website} className="hover:underline">Website</a></li>
                        )}
                    </ul>
                </section>

                <section className="mb-6">
                    <h2 className="text-lg font-semibold uppercase tracking-wider border-b-2 border-blue-400 pb-2 mb-3">Skills</h2>
                    <ul className="flex flex-wrap gap-2 text-sm">
                        {skills.map(skill => <li key={skill} className="bg-gray-700 text-blue-300 px-3 py-1 rounded-full">{skill}</li>)}
                    </ul>
                </section>

                <section>
                    <h2 className="text-lg font-semibold uppercase tracking-wider border-b-2 border-blue-400 pb-2 mb-3">Education</h2>
                    {education.map((edu, index) => (
                        <div key={index} className="text-sm">
                            <h3 className="font-bold">{edu.degree}</h3>
                            <p className="italic">{edu.institution}</p>
                            <p className="text-xs">{edu.dates}</p>
                        </div>
                    ))}
                </section>
            </aside>

            {/* Right Column (Main Content) */}
            <main className="w-2/3 p-8 text-gray-800">
                <section className="mb-6">
                    <h2 className="text-2xl font-bold uppercase tracking-wider text-gray-700 border-b-4 border-gray-300 pb-2 mb-4">Summary</h2>
                    <p className="text-sm leading-relaxed">{summary}</p>
                </section>

                <section>
                    <h2 className="text-2xl font-bold uppercase tracking-wider text-gray-700 border-b-4 border-gray-300 pb-2 mb-4">Experience</h2>
                    {experience.map((job, index) => (
                        <div key={index} className="mb-5 last:mb-0">
                            <div className="flex justify-between items-baseline">
                                <h3 className="text-lg font-bold">{job.role}</h3>
                                <span className="text-sm font-light">{job.dates}</span>
                            </div>
                            <div className="flex justify-between items-baseline mb-1">
                                <h4 className="text-md font-semibold text-blue-600">{job.company}</h4>
                                <span className="text-sm font-light">{job.location}</span>
                            </div>
                            <ul className="list-disc list-inside text-sm space-y-1 mt-2 pl-2">
                                {job.achievements.map((ach, i) => <li key={i}>{ach}</li>)}
                            </ul>
                        </div>
                    ))}
                </section>
            </main>
        </div>
    );
};
