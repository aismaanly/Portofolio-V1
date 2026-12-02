'use client';

import { motion } from "framer-motion";
import { social } from "@/types/main";
import React, { useEffect, useState } from "react";
import { FaLinkedin, FaGithub, FaInstagram, FaTwitter, FaYoutube, FaEnvelope, FaLink } from "react-icons/fa";
import type { IconType } from "react-icons";
import { useTheme } from "next-themes";

const ICON_MAP: Record<string, IconType> = {
    FaLinkedin,
    FaGithub,
    FaInstagram,
    FaTwitter,
    FaYoutube,
    FaEnvelope,
};

interface ContactProps {
    contact?: social[];
    resumeUrl?: string;
    name?: string;
    visible?: boolean;
    onOpenCv?: () => void;
    onOpenChat?: () => void;
}

const Contact = ({ contact = [], visible = false, onOpenChat }: ContactProps) => {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const getSocialName = (icon: string) => {
        if (icon.toLowerCase().includes('linkedin')) return 'LinkedIn';
        if (icon.toLowerCase().includes('github')) return 'GitHub';
        if (icon.toLowerCase().includes('instagram')) return 'Instagram';
        if (icon.toLowerCase().includes('twitter')) return 'Twitter';
        if (icon.toLowerCase().includes('youtube')) return 'YouTube';
        return 'Social';
    };

    const filteredContact = contact.filter(
        (s) => !s.icon.toLowerCase().includes('youtube') && !s.icon.toLowerCase().includes('instagram')
    );

    const linkedinSocial = contact.find((s) => s.icon.toLowerCase().includes('linkedin'));
    const connectUrl = linkedinSocial ? linkedinSocial.link : "https://www.linkedin.com/in/aisma-nurlaili";

    const isDark = mounted && resolvedTheme === 'dark';

    return (
        <footer
            id="contact"
            className={`fixed bottom-0 left-0 w-full h-screen ${isDark ? 'bg-[#120f16]' : 'bg-[#f5f5f5]'} z-10 flex flex-col justify-between pt-24 md:pt-32 pb-24 md:pb-12 overflow-hidden transition-colors duration-300`}
        >
            {/* Grain Noise Overlay */}
            <div
                className="absolute inset-0 z-0 pointer-events-none opacity-[0.03] mix-blend-screen"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
                }}
            ></div>

            {/* Gradient background light source */}
            <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[80vw] h-[50vh] bg-gradient-to-b ${isDark ? 'from-violet-600/10' : 'from-violet-500/5'} to-transparent blur-[120px] pointer-events-none rounded-full`}></div>

            {/* Main content grid */}
            <div className="flex-1 flex items-center z-10 w-full pb-8 md:pb-20">
                <div className="container flex flex-col md:flex-row justify-between items-center gap-10 md:gap-0">
                    <div className="flex flex-col w-full md:w-auto items-center md:items-start">
                        <div className="overflow-hidden pb-4 pt-2 w-full flex justify-center md:justify-start">
                            <motion.h2
                                initial={{ y: "100%", opacity: 0 }}
                                animate={{ y: visible ? 0 : "100%", opacity: visible ? 1 : 0 }}
                                transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
                                className={`font-sans text-3xl min-[360px]:text-4xl min-[480px]:text-5xl md:text-[4.2vw] lg:text-[5vw] ${isDark ? 'text-white' : 'text-neutral-900'} font-extrabold tracking-tight leading-none whitespace-nowrap`}
                            >
                                Build Something
                            </motion.h2>
                        </div>
                        <div className="overflow-hidden pb-4 pt-2 w-full flex justify-center md:justify-start">
                            <motion.h2
                                initial={{ y: "100%", opacity: 0 }}
                                animate={{ y: visible ? 0 : "100%", opacity: visible ? 1 : 0 }}
                                transition={{ duration: 0.8, delay: 0.1, ease: [0.76, 0, 0.24, 1] }}
                                id="contact-cta"
                                className="font-serif italic font-normal text-violet-500 dark:text-violet-400 text-3xl min-[360px]:text-4xl min-[480px]:text-5xl md:text-[4.2vw] lg:text-[5vw] leading-none whitespace-nowrap"
                            >
                                Impactful Together
                            </motion.h2>
                        </div>
                    </div>

                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: visible ? 1 : 0.8, opacity: visible ? 1 : 0 }}
                        transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
                        className="flex justify-start md:justify-end"
                    >
                        <div className="inline-block">
                            <a
                                href={connectUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center justify-center connect-btn group relative w-40 h-40 md:w-48 md:h-48 ${isDark ? 'bg-white border-white' : 'bg-neutral-900 border-neutral-900'} border rounded-full overflow-hidden transition-all duration-500 shadow-xl`}
                            >
                                <span className={`relative z-10 text-xs md:text-sm font-bold uppercase tracking-[0.2em] ${isDark ? 'text-black group-hover:text-white' : 'text-white group-hover:text-white'} transition-colors duration-500 select-none`}>
                                    Let's Connect
                                </span>
                                {/* Hover fill: violet */}
                                <div className="absolute inset-0 bg-violet-600 translate-y-full rounded-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]"></div>
                            </a>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Links, AI Assistant trigger, and Back to top section */}
            <div className="w-full lg:w-11/12 2xl:w-4/5 px-6 2xl:px-0 mx-auto z-10 mt-auto">
                <div className="sm:pl-4 md:pr-20 lg:pr-8">
                    <div className="border-t border-neutral-300 dark:border-neutral-800 pt-6 md:pt-8 flex flex-col md:flex-row justify-between items-center gap-5 md:gap-6">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-3 md:gap-x-7">
                        {filteredContact.map((s: social) => {
                            const IconComponent = ICON_MAP[s.icon] || FaLink;
                            return (
                                <a
                                    key={s.icon}
                                    href={s.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`inline-flex items-center gap-1.5 leading-none ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-black'} transition-colors duration-300 group`}
                                >
                                    <IconComponent className={`w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 text-neutral-400 ${isDark ? 'group-hover:text-white' : 'group-hover:text-black'} transition-colors duration-300`} />
                                    <span className={`text-[10px] md:text-xs uppercase tracking-[0.2em] leading-none ${isDark ? 'text-neutral-400 group-hover:text-white' : 'text-neutral-600 group-hover:text-black'} transition-colors duration-300`}>
                                        {getSocialName(s.icon)}
                                    </span>
                                </a>
                            );
                        })}
                        <a
                            href="mailto:aismanurlaili@gmail.com"
                            className={`inline-flex items-center gap-1.5 leading-none ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-black'} transition-colors duration-300 group`}
                        >
                            <FaEnvelope className={`w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 text-neutral-400 ${isDark ? 'group-hover:text-white' : 'group-hover:text-black'} transition-colors duration-300`} />
                            <span className={`text-[10px] md:text-xs uppercase tracking-[0.2em] leading-none ${isDark ? 'text-neutral-400 group-hover:text-white' : 'text-neutral-600 group-hover:text-black'} transition-colors duration-300`}>
                                Email
                            </span>
                        </a>
                        {onOpenChat && (
                            <button
                                type="button"
                                onClick={onOpenChat}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-violet-500/40 bg-violet-500/10 hover:bg-violet-600 hover:border-violet-600 text-violet-600 dark:text-violet-300 hover:text-white transition-all duration-300 cursor-pointer group leading-none"
                            >
                                <svg
                                    className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
                                </svg>
                                <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.16em] leading-none whitespace-nowrap">
                                    Ask AI Assistant
                                </span>
                            </button>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        aria-label="Back to top"
                        className={`inline-flex items-center gap-1.5 leading-none ${isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-black'} transition-colors duration-300 group cursor-pointer shrink-0`}
                    >
                        <span className="text-[10px] md:text-xs uppercase tracking-[0.2em] leading-none whitespace-nowrap">
                            Back to top
                        </span>
                        <svg
                            className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 group-hover:-translate-y-0.5 transition-transform duration-300"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                        </svg>
                    </button>
                </div>
                </div>
            </div>
        </footer>
    );
};

export default Contact;
