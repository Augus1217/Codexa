import React from 'react'
import Landing from './Landing'
import WhyWe from './WhyWe'
import HowToCreate from './HowToCreate'
import ComparisonSection from './ComparisonSection'
import Example from './Example'
import SEO from '@/seo/SEO'
import seoConfig from '@/seo/seoConfig'
import Breadcrumbs from '@/seo/Breadcrumbs'
import { webPageSchema, breadcrumbSchema } from '@/seo/structuredData'


const ResumeBuilder = () => {
    const breadcrumbItems = [
        { label: 'Home', to: '/' },
        { label: 'Features', to: '/developers' },
        { label: 'Resume Builder', to: '/resume-builder' },
    ];

    return (
        <>
            <SEO
                {...seoConfig.resumeBuilder}
                structuredData={[
                    webPageSchema({
                        name: seoConfig.resumeBuilder.title,
                        description: seoConfig.resumeBuilder.description,
                        url: 'https://codesarthi.in/resume-builder',
                    }),
                    breadcrumbSchema(breadcrumbItems.map(b => ({ name: b.label, url: b.to }))),
                ]}
            />
            <Landing />
            <Breadcrumbs items={breadcrumbItems} />
            <HowToCreate />
            <WhyWe />
            <ComparisonSection />
            <Example />
        </>
    )
}

export default ResumeBuilder