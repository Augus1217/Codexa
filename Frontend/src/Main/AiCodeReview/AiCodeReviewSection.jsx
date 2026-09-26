import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, AlertTriangle, Search } from 'lucide-react';

const steps = [
  {
    id: 1,
    title: 'Identify the issue',
    description: 'Whether it is a common human error or a complex bug, our reviews are powerful assistants in your code quality efforts.',
    icon: <AlertTriangle className="text-white w-5 h-5" />,
    tooltipTitle: 'Problem: Incorrect Threshold Value',
    tooltipDesc: 'The threshold value for PRs with size over 500 is set to 0.8 (80%), which is significantly higher than the threshold for smaller PRs. This appears to be a typo as the previous review already pointed out, and it should likely be 0.08 (8%) to maintain the decreasing threshold pattern.'
  },
  {
    id: 2,
    title: 'Explain why',
    description: 'Understand the "why" behind the issue in order to continuously improve your development practice and build trust with the tool.',
    icon: <Search className="text-white w-5 h-5" />,
    tooltipTitle: 'Why:',
    tooltipDesc: "The threshold value doesn't follow the logical progression of thresholds that decrease as PR size increases."
  },
  {
    id: 3,
    title: 'Recommend a fix',
    description: "Increase the speed at which your team's work with clear suggestion that improve the code way before a second developer enters the loop.",
    icon: <Settings className="text-white w-5 h-5" />,
    tooltipTitle: 'Fix:',
    tooltipDesc: 'Change the threshold value from 0.8 to 0.08 for PRs with size over 500'
  }
];

const AiCodeReviewSection = () => {
  const [activeStep, setActiveStep] = useState(1);

  return (
    <div className="w-full bg-black text-white relative font-sans overflow-hidden min-h-[800px] flex items-center py-24 px-6 md:px-12 lg:px-24">

      {/* Background Image Area */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={activeStep}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            src={activeStep === 1
              ? "https://res.cloudinary.com/dggoaxqxl/image/upload/v1790412812/Screenshot_2026-09-26_at_2.23.27_PM_ds0lit.png"
              : "https://res.cloudinary.com/dggoaxqxl/image/upload/v1790412795/Screenshot_2026-09-26_at_2.22.51_PM_cm7qin.png"
            }
            alt="Code Review Step"
            className="absolute inset-0 w-full h-full object-cover object-right opacity-80"
          />
        </AnimatePresence>

        {/* Smog Gradient */}
        {/* Desktop left-to-right gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent z-10 w-full lg:w-[60%] hidden lg:block"></div>
        
        {/* Mobile/Tablet solid or top-to-bottom overlay for text readability */}
        <div className="absolute inset-0 bg-black/80 lg:hidden z-10"></div>
        
        {/* General subtle dark overlay everywhere */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/40 to-transparent z-10 w-full"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black z-10"></div>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col lg:flex-row gap-16 items-center">
        {/* Left Side - Text & Steps */}
        <div className="w-full lg:w-[55%] flex flex-col gap-8">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 leading-tight">
              Automate AI code reviews for <br className="hidden md:block" /> every PR & Commits
            </h2>
            <p className="text-white text-xl">
              Every review consists of 3 parts
            </p>
          </div>

          <div className="flex flex-col relative ml-2 mt-4">
            {/* Background line for steps */}
            <div className="absolute left-[11px] top-0 bottom-0 w-[2px] bg-gray-800/60 rounded-full z-0"></div>

            {steps.map((step) => {
              const isActive = activeStep === step.id;

              return (
                <div
                  key={step.id}
                  className={`relative flex gap-8 pl-12 py-6 cursor-pointer transition-all duration-300 ${isActive ? 'opacity-100' : 'opacity-40 hover:opacity-70'}`}
                  onClick={() => setActiveStep(step.id)}
                >
                  {/* Animated Active Line Indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeLine"
                      className="absolute left-[10px] top-4 bottom-4 w-[4px] bg-blue-500 rounded-full z-10"
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}

                  <div className="flex flex-col">
                    <h3 className={`text-2xl font-semibold mb-2 transition-colors duration-300 ${isActive ? 'text-white' : 'text-white'}`}>
                      {step.title}
                    </h3>
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <p className="text-white text-lg leading-relaxed mt-2 pr-8">
                            {step.description}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side acts as empty space holder so content stays on the left */}
        <div className="hidden lg:block lg:w-[45%]"></div>
      </div>
    </div>
  );
}
export default AiCodeReviewSection;
