import React from 'react'
import MainHeader from './MainHeader'
import AiCodeReviewSection from './AiCodeReviewSection'
import DifferenceSection from './DifferenceSection'
import TestimonialSection from './TestimonialSection'
import CTASection from './CTASection'

const Main = () => {
    return (
        <div className='bg-black min-h-screen'>
            <MainHeader />
            <DifferenceSection />
            <AiCodeReviewSection />
            <TestimonialSection />
            <CTASection />
        </div>
    )
}

export default Main