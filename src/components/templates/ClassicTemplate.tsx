import { StructuredCv } from '@/types/cv';
import React from 'react';

interface TemplateProps {
    cvData: StructuredCv;
    profilePictureUrl: string | null;
}

export const ClassicTemplate = ({ cvData, profilePictureUrl }: TemplateProps) => {
    const { personalInfo, summary, experience, education, skills } = cvData;

    return (
        <div className="bg-white p-8 font-serif text-gray-800 w-[210mm] h-[297mm]" style={{ backgroundColor: '#ffffff' }}>
            <header className="text-center mb-8">
                <h1 className="text-4xl font-bold tracking-wider mb-2">{personalInfo.name}</h1>
                <div className="flex justify-center gap-x-4 text-sm">
                    <span>{personalInfo.phone}</span>
                    <span>|</span>
                    <a href={`mailto:${personalInfo.email}`} className="text-blue-600 hover:underline">{personalInfo.email}</a>
                    <span>|</span>
                    <span>{personalInfo.location}</span>
                    {personalInfo.linkedin && (
                        <>
                            <span>|</span>
                            <a href={personalInfo.linkedin} className="text-blue-600 hover:underline">LinkedIn</a>
                        </>
                    )}
                </div>
            </header>

            <main>
                <section className="mb-6">
                    <h2 className="text-xl font-semibold border-b-2 border-gray-300 pb-1 mb-3">Professional Summary</h2>
                    <p className="text-sm leading-relaxed">{summary}</p>
                </section>

                <section className="mb-6">
                    <h2 className="text-xl font-semibold border-b-2 border-gray-300 pb-1 mb-3">Skills</h2>
                    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                        {skills.map(skill => <li key={skill} className="bg-gray-200 px-3 py-1 rounded-md">{skill}</li>)}
                    </ul>
                </section>

                <section className="mb-6">
                    <h2 className="text-xl font-semibold border-b-2 border-gray-300 pb-1 mb-3">Professional Experience</h2>
                    {experience.map((job, index) => (
                        <div key={index} className="mb-4 last:mb-0">
                            <div className="flex justify-between items-baseline">
                                <h3 className="text-lg font-bold">{job.role}</h3>
                                <span className="text-sm font-light">{job.dates}</span>
                            </div>
                            <div className="flex justify-between items-baseline mb-1">
                                <h4 className="text-md font-semibold italic">{job.company}</h4>
                                <span className="text-sm font-light">{job.location}</span>
                            </div>
                            <ul className="list-disc list-inside text-sm space-y-1 mt-2">
                                {job.achievements.map((ach, i) => <li key={i}>{ach}</li>)}
                            </ul>
                        </div>
                    ))}
                </section>

                <section>
                    <h2 className="text-xl font-semibold border-b-2 border-gray-300 pb-1 mb-3">Education</h2>
                    {education.map((edu, index) => (
                        <div key={index} className="flex justify-between items-baseline">
                            <div>
                                <h3 className="text-lg font-bold">{edu.degree}</h3>
                                <p className="text-md italic">{edu.institution}</p>
                            </div>
                            <span className="text-sm font-light">{edu.dates}</span>
                        </div>
                    ))}
                </section>
            </main>
        </div>
    );
};
