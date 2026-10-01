import React, { useEffect, useState } from 'react'
import Toast from '../CARRER-PROFILE-CREATION/2/Toast';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import ResumeAiWorking from './ResumeAiWorking';
import axios from 'axios';
import BASE_URL from '../auth/baseURL';
import { ChevronDown, Check, Sparkles, Briefcase } from 'lucide-react';




const StepHeader = ({ stepNumber, title, subtitle, isActive, isCompleted, onToggle, children }) => {
    return (
        <div className="w-full">
            <button
                onClick={onToggle}
                className={`w-full flex items-center justify-between px-6 py-5 rounded-2xl transition-all duration-300 ${isActive
                    ? 'bg-[#121212] border border-[#2a2a2a]'
                    : isCompleted
                        ? 'bg-[#0a0a0a] border border-[#1a1a1a] hover:border-[#2a2a2a]'
                        : 'bg-[#0a0a0a] border border-[#141414] opacity-50 cursor-not-allowed'
                    }`}
            >
                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 transition-all duration-300 ${isCompleted
                        ? 'bg-green-500/20 border border-green-500/30 text-green-400'
                        : isActive
                            ? 'bg-white text-black border border-white'
                            : 'bg-[#1a1a1a] border border-[#2a2a2a] text-theme-text-disabled'
                        }`}>
                        {isCompleted ? <Check className="w-5 h-5" /> : stepNumber}
                    </div>
                    <div className="text-left">
                        <h3 className={`text-lg font-bold ${isActive || isCompleted ? 'text-theme-text-primary' : 'text-zinc-600'}`}>
                            {title}
                        </h3>
                        {subtitle && (
                            <p className={`text-sm mt-0.5 ${isActive || isCompleted ? 'text-theme-text-muted' : 'text-zinc-700'}`}>
                                {subtitle}
                            </p>
                        )}
                    </div>
                </div>
                {(isActive || isCompleted) && (
                    <ChevronDown className={`w-5 h-5 text-theme-text-disabled transition-transform duration-300 ${isActive ? 'rotate-180' : ''}`} />
                )}
            </button>

            <AnimatePresence initial={false}>
                {isActive && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                        <div className="pt-4 pb-2 px-2">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};


const ProgressAndReadiness = () => {
    const [toasts, setToasts] = useState([]);
    const ToastContainer = ({ toasts, removeToast }) => {
        return (
            <div className="fixed bottom-5 right-5 flex flex-col gap-3 z-50">
                <AnimatePresence>
                    {toasts.map((t) => (
                        <Toast
                            key={t.id}
                            {...t}
                            onClose={() => removeToast(t.id)}
                        />
                    ))}
                </AnimatePresence>
            </div>
        );
    };
    const addToast = ({ type = "success", title, message }) => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, type, title, message }]);
    };
    const removeToast = (id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };
    const [jd, setJD] = useState({
        ResumeType: "",
        BroadRole: "",
        Company: "",
        SpecificRole: "",
        JobDescription: ""
    });
    const BroadRole = [
        {
            category: "software_engineering_resume",
            label: "Software Engineering Resume",
            roles: [
                "Software Engineer",
                "Full Stack Developer",
                "Frontend Developer",
                "Backend Developer",
                "Mobile App Developer",
                "Data Scientist",
                "Data Engineer",
                "Machine Learning Engineer",
                "DevOps Engineer",
                "SDET",
                "QA Automation Engineer"
            ]
        },

        {
            category: "technical_specialist_resume",
            label: "Technical Specialist Resume",
            roles: [
                "Cybersecurity Analyst",
                "Data Analyst",
                "Cloud Consultant",
                "Network Engineer",
                "Database Administrator",
                "Solutions Architect"
            ]
        },

        {
            category: "management_resume",
            label: "Management & Strategy Resume",
            roles: [
                "Product Manager",
                "Project Manager",
                "Program Manager",
                "Marketing Manager",
                "Operations Manager"
            ]
        },

        {
            category: "customer_success_resume",
            label: "Customer Success & HR Resume",
            roles: [
                "Customer Service Representative",
                "Account Manager",
                "Relationship Manager",
                "Customer Success Manager",
                "HR Executive",
                "Recruiter"
            ]
        },

        {
            category: "business_analytics_resume",
            label: "Business & Analytics Resume",
            roles: [
                "Business Analyst",
                "Financial Analyst",
                "Investment Analyst",
                "Sales Analyst",
                "Operations Analyst"
            ]
        },

        {
            category: "sales_resume",
            label: "Sales & Business Development Resume",
            roles: [
                "Sales Executive",
                "Business Development Manager",
                "Account Executive",
                "Sales Development Representative",
                "Inside Sales Representative"
            ]
        },

        {
            category: "creative_resume",
            label: "Creative & Design Resume",
            roles: [
                "Web Designer",
                "UI UX Designer",
                "Graphic Designer",
                "Content Writer",
                "Digital Marketing Specialist"
            ]
        }
    ];
    const navigate = useNavigate();

    // Single step state replaces the old boolean flags
    // Step 1 = Broad Role selection, Step 2 = Job Details, Step 3 = Pipeline
    const [currentStep, setCurrentStep] = useState(1);
    // Track which step the user is viewing (can review completed steps)
    const [expandedStep, setExpandedStep] = useState(1);


    const formatJDToTextarea = (jd) => {
        const requiredSkills = jd.requiredSkills
            .map(s => `  \u2022 ${s.skill} (${s.importance})${s.context ? ` \u2014 ${s.context}` : ""}`)
            .join("\n");

        const niceToHave = jd.niceToHaveSkills
            .map(s => `  \u2022 ${s}`)
            .join("\n");

        const responsibilities = jd.responsibilities
            .map(r => `  \u2022 ${r}`)
            .join("\n");

        const interviewFocus = jd.interviewFocus
            .map(i => `  \u2022 ${i.area}: ${i.whatTheyTest}`)
            .join("\n");

        const redFlags = jd.redFlagsForThisRole
            .map(r => `  \u2022 ${r}`)
            .join("\n");

        return `
${jd.jobTitle} \u2014 ${jd.experienceLevel?.seniorityLabel ?? ""} (${jd.experienceLevel?.yearsOfExperience ?? ""})

ABOUT THE COMPANY
${jd.companySummary}

ROLE SUMMARY
${jd.roleSummary}

RESPONSIBILITIES
${responsibilities}

REQUIRED SKILLS
${requiredSkills}

NICE TO HAVE
${niceToHave}

EDUCATION
${jd.experienceLevel?.educationExpectation ?? ""}

INTERVIEW FOCUS
${interviewFocus}

RED FLAGS FOR THIS ROLE
${redFlags}

COMPENSATION
${jd.compensationSignals?.typicalRange ?? ""}
${jd.compensationSignals?.note ?? ""}
`.trim();
    };


    const [jdLoading, setJdLoading] = useState(false);

    const jobDescriptionCreate = async () => {
        try {
            setJdLoading(true);


            const res = await axios.post(`${BASE_URL}/resume/generate-jd`, {
                specificRole: jd.SpecificRole,
                resumeCategory: jd.ResumeType,
                broadRole: jd.BroadRole,
                company: jd.Company
            }, { withCredentials: true })
            const text = formatJDToTextarea(res?.data?.data)

            jd.JobDescription = text;



        } catch (err) {
            addToast(({
                type: "error",
                title: "Error",
                message: err
            }))
        }
        finally {
            setJdLoading(false);
        }
    }

    const handleBroadRoleSelect = (item, subRole) => {
        setJD(prev => ({
            ...prev,
            ResumeType: item.label,
            BroadRole: subRole
        }));
        setCurrentStep(2);
        setExpandedStep(2);
    };

    const handleGenerateResume = () => {
        if (jd.SpecificRole.length == 0 || jd.JobDescription.length === 0 || jd.Company.length === 0) {
            addToast({
                type: "error",
                title: "Error",
                message: "Please Fill All The Details"
            });
            return;
        }

        setCurrentStep(3);
        setExpandedStep(3);
    };

    const handleStepToggle = (step) => {
        // Only allow toggling completed steps or the current active step
        if (step <= currentStep) {
            setExpandedStep(expandedStep === step ? null : step);
        }
    };

    return (
        <div className="min-h-screen bg-theme-bg-primary text-neutral-100 font-sans py-8">
            <ToastContainer toasts={toasts} removeToast={removeToast} />
            <div className="max-w-5xl mx-auto px-4 sm:px-6">

                {/* Page Header */}
                <div className="mb-10">
                    <span className="text-xs font-bold uppercase tracking-widest text-theme-text-disabled block">Career Analysis</span>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-theme-text-primary mt-2 flex items-center gap-3">
                        Progress & Readiness <Sparkles className="w-7 h-7 text-yellow-500" />
                    </h1>
                    <p className="text-theme-text-muted mt-3 max-w-2xl text-base">
                        Analyze your career profile to get growth recommendations, identify areas where you're lagging behind, and discover what you can do to improve.
                    </p>
                </div>

                {/* Stacked Steps */}
                <div className="flex flex-col gap-4">

                    {/* STEP 1: Broad Role Selection */}
                    <StepHeader
                        stepNumber={1}
                        title="Broad Role Division"
                        subtitle={currentStep > 1 ? `${jd.ResumeType} \u2192 ${jd.BroadRole}` : "Select the role category that best fits your profile"}
                        isActive={expandedStep === 1}
                        isCompleted={currentStep > 1}
                        onToggle={() => handleStepToggle(1)}
                    >
                        <div className="space-y-6">
                            {BroadRole.map((item, index1) => (
                                <div
                                    key={index1}
                                    className="flex flex-col gap-4 p-5 rounded-2xl hover:bg-[#141414] transition-colors duration-200"
                                >
                                    <h2 className="text-theme-text-primary font-bold text-lg sm:text-xl flex items-center gap-2">
                                        <Briefcase className="w-5 h-5 text-theme-text-disabled" />
                                        <span className='text-theme-text-muted font-medium'>Resume Category:</span>
                                        <span className='text-theme-text-primary'>{item.label}</span>
                                    </h2>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                        {item.roles.map((subRole, index2) => (
                                            <button
                                                key={index2}
                                                onClick={() => handleBroadRoleSelect(item, subRole)}
                                                className={`
                                                    px-4 py-2.5
                                                    text-sm
                                                    rounded-xl
                                                    transition-all duration-200
                                                    border
                                                    font-medium
                                                    ${jd.BroadRole === subRole
                                                        ? "bg-white text-black border-white"
                                                        : "bg-[#1a1a1a] text-theme-text-secondary border-[#2a2a2a] hover:bg-white hover:text-black hover:border-white"
                                                    }
                                                `}
                                            >
                                                {subRole}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </StepHeader>

                    {/* STEP 2: Job Details Form */}
                    {currentStep >= 2 && (
                        <StepHeader
                            stepNumber={2}
                            title="Job Details"
                            subtitle={currentStep > 2 ? `${jd.SpecificRole} at ${jd.Company}` : "Provide your target role and company details"}
                            isActive={expandedStep === 2}
                            isCompleted={currentStep > 2}
                            onToggle={() => handleStepToggle(2)}
                        >
                            <div className="max-w-4xl mx-auto space-y-6">

                                <p className="text-theme-text-muted text-sm">
                                    Complete your Career Profile first, then provide the job-specific details below to generate a highly personalized, ATS-optimized resume tailored to your target role.
                                </p>

                                {/* Job Role */}
                                <div>
                                    <label className="block text-sm font-semibold text-theme-text-secondary mb-2">
                                        Job Role
                                    </label>
                                    <input
                                        type="text"
                                        value={jd.SpecificRole}
                                        onChange={(e) =>
                                            setJD((prev) => ({
                                                ...prev,
                                                SpecificRole: e.target.value,
                                            }))
                                        }
                                        placeholder="Software Engineer"
                                        className="w-full rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-4 py-3 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500/30 text-theme-text-primary placeholder-zinc-600"
                                    />
                                </div>

                                {/* Company Name */}
                                <div>
                                    <label className="block text-sm font-semibold text-theme-text-secondary mb-2">
                                        Company Name
                                    </label>
                                    <input
                                        type="text"
                                        value={jd.Company}
                                        onChange={(e) =>
                                            setJD(prev => ({
                                                ...prev,
                                                Company: e.target.value
                                            }))
                                        }
                                        placeholder="Google"
                                        className="w-full rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-4 py-3 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500/30 text-theme-text-primary placeholder-zinc-600"
                                    />
                                </div>

                                {/* Job Description */}
                                <div>
                                    <div className="mb-1 flex items-center justify-between">
                                        <label className="block text-sm font-semibold text-theme-text-secondary mb-2">
                                            Job Description
                                        </label>
                                        <div
                                            onClick={() => {
                                                if (jd.Company.length === 0 || jd.SpecificRole.length === 0) {
                                                    addToast({
                                                        type: "error",
                                                        title: "Error",
                                                        message: "Please Add the Company and Specific Role Details"
                                                    });

                                                    return;
                                                }

                                                jobDescriptionCreate();
                                            }}
                                            className='p-2 rounded-full hover:bg-[#2a2a2a] transition-all cursor-pointer'>

                                            {jdLoading ? <svg xmlns="http://www.w3.org/2000/svg" width="1.5em" height="1.5em" viewBox="0 0 24 24">
                                                <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}>
                                                    <path strokeDasharray={18} d="M12 3c4.97 0 9 4.03 9 9">
                                                        <animate fill="freeze" attributeName="stroke-dashoffset" dur="0.3s" values="18;0"></animate>
                                                        <animateTransform attributeName="transform" dur="1.5s" repeatCount="indefinite" type="rotate" values="0 12 12;360 12 12"></animateTransform>
                                                    </path>
                                                    <path strokeDasharray={60} d="M12 3c4.97 0 9 4.03 9 9c0 4.97 -4.03 9 -9 9c-4.97 0 -9 -4.03 -9 -9c0 -4.97 4.03 -9 9 -9Z" opacity={0.3}>
                                                        <animate fill="freeze" attributeName="stroke-dashoffset" dur="1.2s" values="60;0"></animate>
                                                    </path>
                                                </g>
                                            </svg> : <svg xmlns="http://www.w3.org/2000/svg" width="1.5em" height="1.5em" viewBox="0 0 24 24">
                                                <path fill="#fff" d="M20.455 17.543L23.68 19l-3.225 1.456L19 23.68l-1.456-3.223L14.32 19l3.224-1.456L19 14.32zM22.415 6.5L8.294 20.62a3 3 0 0 1-2.122.88H1.5l.001-4.672a3 3 0 0 1 .878-2.121L16.5.585zM6.077 2.92L8.244 4L6.077 5.078L5 7.244L3.922 5.078L1.756 4l2.166-1.08L5 .756zM3.5 19.5h2.672a1 1 0 0 0 .707-.294L8.586 17.5L5.5 14.414L3.794 16.12a1 1 0 0 0-.293.707z"></path>
                                            </svg>}
                                        </div>
                                    </div>
                                    <textarea
                                        rows={12}
                                        value={jd.JobDescription}
                                        onChange={(e) =>
                                            setJD((prev) => ({
                                                ...prev,
                                                JobDescription: e.target.value,
                                            }))
                                        }
                                        placeholder="Paste the complete job description here..."
                                        className="w-full rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-4 py-3 resize-none outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500/30 text-theme-text-primary placeholder-zinc-600"
                                    />
                                </div>

                                {/* Selected Details Summary */}
                                <div className="rounded-xl bg-[#141414] p-4 border border-[#2a2a2a]">
                                    <div className="flex flex-col gap-2">
                                        <div>
                                            <span className="font-semibold text-theme-text-secondary">
                                                Resume Category:
                                            </span>{" "}
                                            <span className='text-theme-text-primary'>
                                                {jd.ResumeType}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="font-semibold text-theme-text-secondary">
                                                Selected Role:
                                            </span>{" "}
                                            <span className='text-theme-text-primary'>
                                                {jd.BroadRole}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <button
                                        onClick={() => {
                                            setCurrentStep(1);
                                            setExpandedStep(1);
                                            setJD(prev => ({
                                                ...prev,
                                                ResumeType: "",
                                                BroadRole: ""
                                            }));
                                        }}
                                        className="px-6 py-3 rounded-xl border border-[#2a2a2a] font-semibold text-theme-text-secondary hover:text-theme-text-primary hover:border-zinc-500 transition-all"
                                    >
                                        Back
                                    </button>

                                    <button
                                        className="flex-1 px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-zinc-200 transition-all disabled:opacity-50"
                                        onClick={handleGenerateResume}
                                    >
                                        Generate Resume
                                    </button>
                                </div>
                            </div>
                        </StepHeader>
                    )}

                    {/* STEP 3: Resume AI Pipeline */}
                    {currentStep >= 3 && (
                        <StepHeader
                            stepNumber={3}
                            title="Career Profile Analysis"
                            subtitle="AI-powered analysis and resume generation in progress"
                            isActive={expandedStep === 3}
                            isCompleted={false}
                            onToggle={() => handleStepToggle(3)}
                        >
                            <ResumeAiWorking
                                addToast={addToast}
                                SpecificRole={jd.SpecificRole}
                                BroadRole={jd.BroadRole}
                                Company={jd.Company}
                                JobDescription={jd.JobDescription}
                                ResumeType={jd.ResumeType}
                            />
                        </StepHeader>
                    )}

                </div>
            </div>
        </div>
    )
}

export default ProgressAndReadiness