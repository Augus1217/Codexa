import React from 'react'
import Landing from './Landing'
import FirstBlock from './FirstBlock'
import SecondBlock from './SecondBlock'
import ThirdBlock from './ThirdBlock'
import SEO from '@/seo/SEO'
import seoConfig from '@/seo/seoConfig'
import Breadcrumbs from '@/seo/Breadcrumbs'
import { webPageSchema, breadcrumbSchema } from '@/seo/structuredData'

const MockInterview = () => {
    const breadcrumbItems = [
        { label: 'Home', to: '/' },
        { label: 'Features', to: '/developers' },
        { label: 'Mock Interview', to: '/mock-interview' },
    ];

    return (
        <div className='bg-gray-200'>
            <SEO
                {...seoConfig.mockInterview}
                structuredData={[
                    webPageSchema({
                        name: seoConfig.mockInterview.title,
                        description: seoConfig.mockInterview.description,
                        url: 'https://codesarthi.in/mock-interview',
                    }),
                    breadcrumbSchema(breadcrumbItems.map(b => ({ name: b.label, url: b.to }))),
                ]}
            />
            <Landing />
            <Breadcrumbs items={breadcrumbItems} />
            <SecondBlock />
            <FirstBlock />
            <ThirdBlock />
        </div>
    )
}

export default MockInterview