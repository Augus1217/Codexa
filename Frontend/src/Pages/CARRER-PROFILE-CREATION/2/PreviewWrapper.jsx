import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Preview from './Preview';

const PreviewWrapper = () => {
    const location = useLocation();
    const resumeData = location.state?.resumeData || {};
    const [activeTab, setActiveTab] = useState('score');

    return (
        <div className="h-screen w-full flex justify-center items-center p-10 bg-base-100">
            <div className="w-full max-w-4xl h-full rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
                <Preview 
                    resumeData={resumeData}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    sectionType="overall"
                    tips={[{ emoji: "🎉", title: "You're done!", body: "Review your final score and download your resume." }]}
                />
            </div>
        </div>
    );
}

export default PreviewWrapper;
