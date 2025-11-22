import { StructuredCv } from '@/types/cv';
import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Globe } from 'lucide-react';

interface TemplateProps {
    cvData: StructuredCv;
    profilePictureUrl: string | null;
}

export const CreativeTemplate = ({ cvData, profilePictureUrl }: TemplateProps) => {
    const { personalInfo, summary, experience, education, skills } = cvData;

    return (
        <div className="bg-white p-8 font-sans text-gray-800 w-[210mm] h-[297mm]" style={{ backgroundColor: '#ffffff' }}>
            <div className="grid grid-cols-3 gap-8">
                {/* Left Column (Photo and Info) */}
                <div className="col-span-1">
                    {profilePictureUrl && (
                        <img src={profilePictureUrl} alt={personalInfo.name} className="w-full rounded-lg mb-6" />
                    )}
                    <h2 className="text-xl font-bold text-blue-700 mb-4">Contact</h2>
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

                    <h2 className="text-xl font-bold text-blue-700 mt-8 mb-4">Education</h2>
                    {education.map((edu, index) => (
                        <div key={index} className="text-sm mb-4">
                            <h3 className="font-semibold">{edu.degree}</h3>
                            <p className="italic text-gray-600">{edu.institution}</p>
                            <p className="text-xs text-gray-500">{edu.dates}</p>
                        </div>
                    ))}
                </div>

                {/* Right Column (Main Content) */}
                <div className="col-span-2">
                    <header className="mb-8">
                        <div className="bg-blue-700 text-white p-6 rounded-r-full -ml-14">
                            <h1 className="text-4xl font-extrabold tracking-tight">{personalInfo.name}</h1>
                        </div>
                    </header>

                    <section className="mb-6">
                        <h2 className="text-2xl font-bold text-blue-700 border-b-2 border-blue-200 pb-2 mb-3">Professional Summary</h2>
                        <p className="text-sm leading-relaxed">{summary}</p>
                    </section>

                    <section className="mb-6">
                        <h2 className="text-2xl font-bold text-blue-700 border-b-2 border-blue-200 pb-2 mb-3">Skills</h2>
                        <ul className="flex flex-wrap gap-2 text-sm">
                            {skills.map(skill => <li key={skill} className="bg-blue-100 text-blue-800 font-medium px-3 py-1 rounded-md">{skill}</li>)}
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-blue-700 border-b-2 border-blue-200 pb-2 mb-3">Experience</h2>
                        {experience.map((job, index) => (
                            <div key={index} className="mb-4 last:mb-0">
                                <div className="flex justify-between items-baseline">
                                    <h3 className="text-lg font-bold">{job.role}</h3>
                                    <span className="text-sm font-medium text-gray-600">{job.dates}</span>
                                </div>
                                <div className="flex justify-between items-baseline mb-1">
                                    <h4 className="text-md font-semibold italic text-gray-700">{job.company}</h4>
                                    <span className="text-sm text-gray-500">{job.location}</span>
                                </div>
                                <ul className="list-disc list-inside text-sm space-y-1 mt-2 pl-2">
                                    {job.achievements.map((ach, i) => <li key={i}>{ach}</li>)}
                                </ul>
                            </div>
                        ))}
                    </section>
                </div>
            </div>
        </div>
    );
};
