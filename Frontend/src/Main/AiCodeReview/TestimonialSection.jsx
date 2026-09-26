import React from 'react';
import { motion } from 'framer-motion';

const TestimonialSection = () => {
  return (
    <section className="w-full bg-black py-24 px-6 md:px-12 lg:px-24 flex justify-center font-sans pb-32">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-5xl w-full relative"
      >
        {/* A subtle decorative top line to anchor the testimonial */}
        <div className="w-10 h-[1px] bg-gray-600 mb-12"></div>
        
        <div className="flex flex-col gap-12">
          <p className="text-2xl md:text-3xl lg:text-[34px] text-gray-200 leading-snug font-medium tracking-tight">
            "Workflow automation has had a cascading impact on improving business outcomes while enabling my team to focus on solving the correct problems. Tracking DORA metrics helped us pinpoint areas of flow that could be enhanced, dramatically boosting team morale and engagement."
          </p>
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-t border-white/[0.04] pt-8">
            <div className="flex flex-col gap-0.5">
              <span className="text-white font-medium text-[16px] tracking-tight">Craig W.</span>
              <span className="text-gray-500 text-[14px]">Head of Engineering, Flipdish</span>
            </div>
            
            <div className="opacity-50 hover:opacity-100 transition-opacity duration-500 grayscale hover:grayscale-0 mt-2 sm:mt-0">
              <img src="https://www.flipdish.com/uploads/logos/flipdish-logo-wo.svg" alt="Flipdish Logo" className="h-[22px] w-auto" />
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default TestimonialSection;
