import React, { useEffect, useRef, useState } from 'react'
import Nav from './Nav'
import OpenCodexaButton from './OpenCodexaButton'
import { useNavigate } from 'react-router-dom';
import Brands from './Brands'
import {
    ProjectManagementSVG,
    DevConnectSVG,
    DevDiarySVG,
    ToolkitSVG,
} from './SegmentIllustrations'

const MainCTAbutton2 = ({ ClassName = "" }) => {
    const navigate = useNavigate()
    return (


        <div onClick={() => navigate("/signup")} className={` flex items-center justify-between cursor-pointer text-black  font-bold ${ClassName}`}>

            <span className="text-white relative -right-[1px] shrink-0" >
                <svg className='h-[33px] sm:h-[40px]' viewBox="0 0 15 40" xmlns="http://www.w3.org/2000/svg" version="1.1" xmlnsXlink="http://www.w3.org/1999/xlink" transform="matrix(-1,0,0,1,0,0)">
                    <path d="M0 .5h11A3.5 3.5 0 0 1 14.5 4v20.523a5.5 5.5 0 0 1-1.416 3.684l-8.547 9.477A5.5 5.5 0 0 1 .453 39.5H0" data-stroke="true"
                        strokeWidth='2'
                        stroke='#ffffff'
                    ></path>
                </svg>
            </span>

            <button className="border-white text-white border-b-[1.5px]  border-t-[1.5px] px-2  sm:px-4 py-[4px]  sm:py-[6.9px] ">About Codexa</button>
            <span className="text-white relative -left-[1px] shrink-0">
                <svg className='h-[33px] sm:h-[40px]' viewBox="0 0 15 40" xmlns="http://www.w3.org/2000/svg">
                    <path
                        d="M0 .5h11A3.5 3.5 0 0 1 14.5 4v20.523a5.5 5.5 0 0 1-1.416 3.684l-8.547 9.477A5.5 5.5 0 0 1 .453 39.5H0"

                        strokeWidth='1'
                        stroke='#ffffff'
                    />
                </svg>
            </span>
        </div>
    )
}

const SEGMENT_CARDS = [
    {
        svg: <ProjectManagementSVG />,
        Heading: "Project Management",
        subHeading: "Manage teams, projects, issues, and AI-verified milestones in one place."
    },
    {
        svg: <DevConnectSVG />,
        Heading: "DevConnect",
        subHeading: "Connect with developers, chat in real time, and collaborate effortlessly."
    },
    {
        svg: <DevDiarySVG />,
        Heading: "Dev Diary",
        subHeading: "Track daily goals, write block-editor notes, and schedule your deep work."
    },
    {
        svg: <ToolkitSVG />,
        Heading: "Developer Toolkit",
        subHeading: "Browse curated tech docs, study flashcards, and explore engineering blogs."
    },
];

const Card = ({ idx }) => {
    const cardRef = useRef(null);
    const [tiltStyle, setTiltStyle] = useState({
        transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
        transition: 'transform 0.5s ease-out'
    });

    const handleMouseMove = (e) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -7; // Subtle weighted tilt (max 7deg)
        const rotateY = ((x - centerX) / centerX) * 7;

        setTiltStyle({
            transform: `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
            transition: 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)'
        });
    };

    const handleMouseLeaveCard = () => {
        setTiltStyle({
            transform: `perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
            transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)'
        });
    };

    const cardData = SEGMENT_CARDS[idx] || SEGMENT_CARDS[0];
    return (
        <div className="group flex flex-col items-center justify-center w-full h-full">
            <div className='w-[99%] h-full flex flex-col bg-transparent px-5'>
                <div className='text-xl sm:text-2xl text-white font-display font-semibold tracking-[-0.02em] p-2'>
                    {cardData.Heading}
                </div>
                <p className='text-sm sm:text-[15px] text-zinc-400 font-display font-normal leading-relaxed w-[92%] mt-0.5 px-2 pb-8'>{cardData.subHeading}</p>

                <div
                    ref={cardRef}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeaveCard}
                    style={tiltStyle}
                    className="relative w-full h-[450px] rounded-3xl overflow-hidden mt-auto bg-[linear-gradient(180deg,rgba(255,255,255,0.045)_0%,rgba(255,255,255,0.015)_45%,rgba(0,0,0,0)_100%)] will-change-transform transition-[background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/[0.02]"
                >
                    <div className="w-full h-full flex items-center justify-center p-4">
                        {cardData.svg}
                    </div>
                </div>
            </div>
        </div>
    )
}


const Main2 = ({ ctaData, user }) => {

    const navigate = useNavigate();

    const [transform, setTransform] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setTransform(false);
        }, 1500);

        return () => clearTimeout(timer);
    }, []);


    return (
        <div id="home"
            className="w-full min-h-screen bg-black overflow-x-hidden"
        >
            <div className="w-full min-h-screen bg-black flex flex-col items-start justify-start py-4 sm:py-6 px-1 sm:px-4 relative overflow-hidden">

                {/* 🌌 Dashboard Background Preview placed cleanly in the top margin gap */}
                {/* Ethereal Ambient Backglow */}
                <div className="absolute top-[65px] sm:top-[85px] left-1/2 -translate-x-1/2 w-[90%] sm:w-[75%] max-w-5xl h-[180px] sm:h-[240px] bg-gradient-to-r from-white/25 via-white/30 to-blue-600/25 blur-[75px] pointer-events-none rounded-full z-0" />

                {/* Dashboard Screenshot Window */}
                <div className="absolute top-[65px] sm:top-[85px] left-1/2 -translate-x-1/2 w-[98%] sm:w-[92%] lg:w-[86%] max-w-7xl h-[360px] min-[450px]:h-[440px] sm:h-[580px] lg:h-[680px] overflow-hidden pointer-events-none select-none z-0 rounded-t-xl sm:rounded-t-2xl border-t border-x border-white/10 shadow-[0_-10px_40px_rgba(255,255,255,0.03)]">
                    <img
                        src="https://res.cloudinary.com/dj0ivep44/image/upload/v1785955500/Screenshot_2026-08-06_at_12.14.04_AM_p31mh3.png"
                        alt="Codexa Dashboard Preview"
                        className="w-full h-full object-cover object-[center_top] sm:object-cover sm:object-[center_top] opacity-85 sm:opacity-95 filter contrast-[1.05] brightness-95 transition-opacity duration-700"
                    />

                    {/* Multi-layer Precision Dissolve Gradients ("Invisible in Dark Theme" Effect) */}
                    {/* 1. Primary Vertical Dissolve (Keeps the 250px top gap crystal clear, then dissolves to black before text) */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent via-30% to-black to-80% z-10" />

                    {/* 2. Deep Bottom Darkness to guarantee 100% typography & CTA contrast */}
                    <div className="absolute inset-x-0 bottom-0 h-[65%] bg-gradient-to-t from-black via-black/90 via-50% to-transparent z-10" />

                    {/* 3. Side Vignettes (Smooth horizontal edge blending into dark theme boundaries) */}
                    <div className="absolute inset-y-0 left-0 w-[25%] sm:w-[30%] bg-gradient-to-r from-black via-black/65 via-40% to-transparent z-10" />
                    <div className="absolute inset-y-0 right-0 w-[25%] sm:w-[30%] bg-gradient-to-l from-black via-black/65 via-40% to-transparent z-10" />

                    {/* 4. Top Header Melt (Soft transition beneath the Navbar) */}
                    <div className="absolute top-0 inset-x-0 h-14 sm:h-20 bg-gradient-to-b from-black via-black/40 to-transparent z-10" />
                </div>

                <div className="w-full relative z-20">
                    <Nav ctaData={ctaData} user={user} withSpacer />
                </div>

                <div className='w-full max-[400px]:px-2 px-4 sm:px-6 py-6 relative flex flex-col items-start justify-start mt-[140px] min-[450px]:mt-[180px] sm:mt-[350px]'>
                    <h1 className='text-[#f9f9f9] font-display font-bold tracking-[-0.04em] leading-[1.03] text-3xl min-[450px]:text-4xl sm:text-5xl lg:text-6xl xl:text-[5.25rem]'>
                        Codexa is an Ecosystem
                        <br />
                        designed for <span className='font-editorial italic font-normal tracking-[-0.01em] text-zinc-200'>Developers.</span>
                    </h1>

                    <div className='relative mt-7 sm:mt-10 flex flex-wrap gap-2 sm:gap-4'>
                        <OpenCodexaButton ctaData={ctaData} user={user} />
                        <MainCTAbutton2 />
                    </div>

                </div>

                <div className='w-full py-6 relative  flex flex-row lg:grid lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-2 overflow-x-auto lg:overflow-x-visible snap-x snap-mandatory  [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]'>
                    <div className="w-[88vw] sm:w-[46vw] lg:w-full flex-shrink-0 snap-center">
                        <Card idx={0} />
                    </div>
                    <div className="w-[88vw] sm:w-[46vw] lg:w-full flex-shrink-0 snap-center">
                        <Card idx={1} />
                    </div>
                    <div className="w-[88vw] sm:w-[46vw] lg:w-full flex-shrink-0 snap-center">
                        <Card idx={2} />
                    </div>
                    <div className="w-[88vw] sm:w-[46vw] lg:w-full flex-shrink-0 snap-center">
                        <Card idx={3} />
                    </div>
                </div>

                <div className='h-[1.5px] w-[95%] mx-auto bg-white/30 mt-3 sm:mt-5'>

                </div>
                <Brands />

            </div>
        </div>
    )
}

export default Main2