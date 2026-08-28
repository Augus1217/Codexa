import React from 'react'
import SEO from '@/seo/SEO'
import seoConfig from '@/seo/seoConfig'

const Blogs = () => {
    return (
        <>
            <SEO {...seoConfig.blogs} />
            <div>Blogs</div>
        </>
    )
}

export default Blogs