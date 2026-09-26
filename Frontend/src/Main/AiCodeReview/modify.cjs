const fs = require('fs');
const file = '/Users/vineetchandel/Developer/CodeSarthi-main/Frontend/src/Main/AiCodeReview/AiCodeReviewSection.jsx';
const content = fs.readFileSync(file, 'utf8');
const lines = content.split('\n');

const returnStart = lines.findIndex(l => l.trim() === 'return (');
const returnEnd = lines.length - 3; 

const newComponent = `  return (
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
            className="absolute right-[-10%] md:right-[-5%] top-1/2 -translate-y-1/2 w-full md:w-[75%] h-auto max-h-[150%] object-cover object-left-top opacity-90"
          />
        </AnimatePresence>
        
        {/* Smog Gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/95 to-transparent z-10 w-full lg:w-[60%]"></div>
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
            <p className="text-gray-400 text-xl">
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
                  className={\`relative flex gap-8 pl-12 py-6 cursor-pointer transition-all duration-300 \${isActive ? 'opacity-100' : 'opacity-40 hover:opacity-70'}\`}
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
                    <h3 className={\`text-2xl font-semibold mb-2 transition-colors duration-300 \${isActive ? 'text-white' : 'text-gray-400'}\`}>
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
                          <p className="text-gray-400 text-lg leading-relaxed mt-2 pr-8">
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
  );`;

const newLines = [...lines.slice(0, returnStart), newComponent, ...lines.slice(returnEnd)];
fs.writeFileSync(file, newLines.join('\n'));
console.log('done');
