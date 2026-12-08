'use client';
import { useTheme } from 'next-themes';
import Image from 'next/image';
import { Link as ScrollLink } from 'react-scroll';
import Typewriter from 'typewriter-effect';
import { IoIosArrowForward } from 'react-icons/io';
import { main } from '@/types/main';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface HeroProps {
    mainData: main;
    visible?: boolean;
    startAnimation?: boolean;
}

const Hero = ({ mainData, visible = true, startAnimation = true }: HeroProps) => {
    const { resolvedTheme } = useTheme();
    const { name, titles, heroImage, shortDesc } = mainData;
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const nameParts = name.split(' ');
    const firstName = nameParts[0] || 'Aisma';
    const lastName = nameParts.slice(1).join(' ') || 'Nurlaili';

    const isDark = mounted && resolvedTheme === 'dark';

    const summaryText =
        shortDesc && !shortDesc.toLowerCase().includes('creating impactful dashboards, and optimizing strategies')
            ? shortDesc
            : 'Building production-ready AI applications with LLMs, Retrieval-Augmented Generation (RAG), and actionable data analytics to solve complex business problems.';

    return (
        <section
            id='home'
            className={`sticky top-0 min-h-screen md:h-screen w-full mx-auto overflow-hidden will-change-transform flex flex-col justify-center ${isDark ? "bg-[#120f16]" : "bg-[#f5f5f5]"}`}
            style={{
                zIndex: visible ? 15 : 0,
                opacity: visible ? 1 : 0,
                pointerEvents: visible ? 'auto' : 'none',
                transition: 'opacity 0.4s ease'
            }}
        >
            {/* Background */}
            <div className="absolute -z-10 h-full w-full">
                <div className={`w-full h-full ${isDark ? 'bg-[#120f16]' : 'bg-[#f5f5f5]'}`}></div>
            </div>

            {/* Unified Responsive Hero Layout */}
            <div className="flex flex-col md:grid md:grid-cols-[46%_54%] items-center justify-center max-w-[1200px] mx-auto h-full w-full relative pt-[4vh] pb-20 px-6 md:p-0 gap-4 md:gap-0">
                {/* Text Column */}
                <div className="order-2 md:order-1 flex flex-col items-center md:items-start text-center md:text-left gap-4 md:gap-5 md:pl-8 lg:pl-16 md:pr-4 md:pt-20 md:pb-12">
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={startAnimation ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                        transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                        className="text-4xl min-[360px]:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.08] md:leading-[1.05] tracking-tight text-black dark:text-white select-none md:select-auto"
                    >
                        <span className="font-serif italic font-normal text-violet-600 dark:text-violet-400 block mb-1 md:mb-2">Hi, I'm</span>
                        {firstName}<br />{lastName}
                    </motion.h1>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={startAnimation ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                        transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="flex flex-row items-baseline justify-center md:justify-start gap-1.5 text-sm md:text-xl lg:text-2xl leading-snug whitespace-nowrap"
                    >
                        <h2 className="text-neutral-600 md:text-neutral-800 dark:text-neutral-300 md:dark:text-white leading-snug">Specializing in</h2>
                        <span className="inline-flex items-baseline leading-snug text-violet-600 dark:text-violet-400 font-semibold">
                            <Typewriter
                                options={{
                                    strings: titles,
                                    autoStart: true,
                                    loop: true,
                                    deleteSpeed: 50,
                                    delay: 50,
                                    wrapperClassName: "text-violet-600 dark:text-violet-400 font-semibold leading-snug",
                                    cursorClassName: "text-violet-600 dark:text-violet-400 font-normal leading-snug"
                                }}
                            />
                        </span>
                    </motion.div>

                    {/* Value Proposition Summary */}
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={startAnimation ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                        transition={{ duration: 0.8, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="max-w-md text-xs sm:text-sm text-black/70 dark:text-white/70 leading-relaxed"
                    >
                        {summaryText}
                    </motion.p>

                    {/* Hero Action Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={startAnimation ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                        transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 md:gap-3 pt-3 md:pt-1"
                    >
                        <ScrollLink
                            className="w-fit text-xs md:text-sm font-semibold py-2.5 px-4 md:px-5 cursor-pointer flex items-center gap-1.5 rounded-full border border-black/40 dark:border-white/40 bg-transparent hover:bg-black dark:hover:bg-white hover:border-black dark:hover:border-white text-black dark:text-white hover:text-white dark:hover:text-black transition-all duration-300 group"
                            to={'about'}
                            offset={-60}
                            smooth={true}
                            duration={500}
                        >
                            <span>About Me</span>
                        </ScrollLink>

                        <ScrollLink
                            className="w-fit text-xs md:text-sm font-semibold py-2.5 px-4 md:px-5 cursor-pointer flex items-center gap-1.5 rounded-full bg-violet-600 hover:bg-black dark:hover:bg-white border border-violet-600 hover:border-black dark:hover:border-white text-white hover:text-white dark:hover:text-black transition-all duration-300 group shadow-md hover:shadow-none"
                            to={'project'}
                            offset={-20}
                            smooth={true}
                            duration={500}
                        >
                            <span>View Projects</span>
                            <IoIosArrowForward className='group-hover:translate-x-1 transition-transform' />
                        </ScrollLink>
                    </motion.div>

                    {/* Scroll Indicator - inline after buttons on mobile, pinned bottom on desktop */}
                    <div className="pointer-events-none mt-2 md:mt-0 md:absolute md:inset-x-0 md:bottom-7 z-20 flex justify-center">
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={startAnimation ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                            transition={{ duration: 0.8, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
                            className="pointer-events-auto"
                        >
                            <ScrollLink
                                to="about"
                                offset={-60}
                                smooth={true}
                                duration={500}
                                aria-label="Scroll down to About section"
                                className="group flex flex-col items-center gap-1.5 cursor-pointer select-none text-black/50 dark:text-white/50 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                            >
                                <span className="text-[11px] md:text-xs font-medium uppercase tracking-[0.25em] pl-[0.25em]">
                                    Scroll
                                </span>
                                <motion.svg
                                    animate={{ y: [0, 5, 0] }}
                                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </motion.svg>
                            </ScrollLink>
                        </motion.div>
                    </div>
                </div>

                {/* Image Column */}
                <div className="order-1 md:order-2 relative md:w-full md:h-full flex items-center justify-center">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={startAnimation ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
                        transition={{ duration: 1.0, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="relative w-32 h-32 sm:w-44 sm:h-44 md:w-full md:h-[72%] md:max-h-[480px] lg:max-h-[530px] flex items-end justify-center overflow-hidden"
                    >
                        <Image
                            src={heroImage || '/hero-home.png'}
                            alt={name}
                            width={800}
                            height={800}
                            priority
                            sizes="(max-width: 768px) 192px, 54vw"
                            className="object-contain object-bottom w-full h-full select-none pointer-events-none"
                            style={{
                                maskImage: 'radial-gradient(ellipse 150% 100% at 50% 0%, black 75%, transparent 100%)',
                                WebkitMaskImage: 'radial-gradient(ellipse 150% 100% at 50% 0%, black 75%, transparent 100%)'
                            }}
                        />
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
