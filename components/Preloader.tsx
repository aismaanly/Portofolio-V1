'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface PreloaderProps {
    onComplete: () => void;
}

const SESSION_KEY = 'aisma_portfolio_preloader_seen';

const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
    const [showSubtitle, setShowSubtitle] = useState(false);
    const [showLoader, setShowLoader] = useState(false);
    const [progress, setProgress] = useState(0);
    const [isExiting, setIsExiting] = useState(false);
    const onCompleteRef = useRef(onComplete);
    onCompleteRef.current = onComplete;

    const firstWord = "AISMA".split("");
    const secondWord = "NURLAILI".split("");

    const finishPreloader = useCallback(() => {
        try {
            sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
            // Ignore storage errors in restricted environments
        }
        document.body.style.overflow = '';
        onCompleteRef.current();
    }, []);

    useEffect(() => {
        try {
            if (sessionStorage.getItem(SESSION_KEY) === '1') {
                onCompleteRef.current();
                return;
            }
        } catch {
            // Ignore storage errors
        }

        document.body.style.overflow = 'hidden';
        let rafId: number | null = null;

        const subtitleTimeout = setTimeout(() => {
            setShowSubtitle(true);
        }, 320);

        const loaderTimeout = setTimeout(() => {
            setShowLoader(true);
        }, 450);

        const progressStartTimeout = setTimeout(() => {
            const duration = 550;
            const startTime = performance.now();

            const animateProgress = (now: number) => {
                const elapsed = now - startTime;
                const p = Math.min(elapsed / duration, 1);

                const easedProgress = p < 0.5
                    ? 8 * p * p * p * p
                    : 1 - Math.pow(-2 * p + 2, 4) / 2;

                setProgress(easedProgress * 100);

                if (p < 1) {
                    rafId = requestAnimationFrame(animateProgress);
                }
            };

            rafId = requestAnimationFrame(animateProgress);
        }, 480);

        const exitTimeout = setTimeout(() => {
            setIsExiting(true);
        }, 1100);

        const completeTimeout = setTimeout(() => {
            finishPreloader();
        }, 1500);

        return () => {
            clearTimeout(subtitleTimeout);
            clearTimeout(loaderTimeout);
            clearTimeout(progressStartTimeout);
            clearTimeout(exitTimeout);
            clearTimeout(completeTimeout);
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
            }
            document.body.style.overflow = '';
        };
    }, [finishPreloader]);

    return (
        <motion.div
            onClick={finishPreloader}
            role="button"
            tabIndex={0}
            aria-label="Skip intro animation"
            onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
                if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
                    finishPreloader();
                }
            }}
            initial={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
            animate={{
                opacity: isExiting ? 0 : 1,
                filter: isExiting ? "blur(8px)" : "blur(0px)",
                scale: isExiting ? 1.03 : 1
            }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f5f5f5] dark:bg-[#120f16] text-black dark:text-white select-none cursor-pointer overflow-hidden"
        >
            <motion.div
                animate={{ y: isExiting ? -8 : 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center justify-center"
            >
                {/* Name / Title */}
                <div className="flex flex-col md:flex-row items-center justify-center gap-y-2 md:gap-y-0 md:gap-x-4 px-4 max-w-4xl text-center">
                    {/* AISMA */}
                    <div className="flex items-center justify-center">
                        {firstWord.map((char, index) => {
                            const delay = 0.05 + (index * 0.025);
                            return (
                                <motion.span
                                    key={`first-${index}`}
                                    initial={{ opacity: 0, y: 18, scale: 0.96, filter: 'blur(6px)' }}
                                    animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                                    transition={{
                                        duration: 0.45,
                                        delay: delay,
                                        ease: [0.22, 1, 0.36, 1]
                                    }}
                                    className="inline-block text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-[0.25em] font-sans text-violet-600 dark:text-violet-600"
                                >
                                    {char}
                                </motion.span>
                            );
                        })}
                    </div>
                    {/* NURLAILI */}
                    <div className="flex items-center justify-center pl-[0.25em] md:pl-0">
                        {secondWord.map((char, index) => {
                            const adjustedIndex = index + 5;
                            const delay = 0.05 + (adjustedIndex * 0.025);
                            return (
                                <motion.span
                                    key={`second-${index}`}
                                    initial={{ opacity: 0, y: 18, scale: 0.96, filter: 'blur(6px)' }}
                                    animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                                    transition={{
                                        duration: 0.45,
                                        delay: delay,
                                        ease: [0.22, 1, 0.36, 1]
                                    }}
                                    className="inline-block text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-[0.25em] font-sans text-black dark:text-white"
                                >
                                    {char}
                                </motion.span>
                            );
                        })}
                    </div>
                </div>

                {/* Subtitle */}
                <div className="h-10 mt-4 flex items-center justify-center">
                    {showSubtitle && (
                        <motion.span
                            initial={{ opacity: 0, y: 7, filter: 'blur(5px)' }}
                            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            className="text-sm md:text-base font-bold tracking-[0.55em] uppercase text-violet-600/60 dark:text-violet-400/60 pl-[0.55em] font-mono"
                        >
                            Portfolio
                        </motion.span>
                    )}
                </div>

                {/* Loading Line */}
                <div className="h-6 mt-6 flex items-center justify-center">
                    {showLoader && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className="w-48 sm:w-56 md:w-64 h-[1px] bg-black/5 dark:bg-white/5 relative overflow-hidden rounded-full"
                        >
                            <div
                                className="absolute left-0 top-0 h-full bg-gradient-to-r from-transparent via-violet-500/50 to-violet-600 dark:via-violet-400/50 dark:to-violet-400 shadow-[0_0_8px_rgba(124,58,237,0.3)] transition-all duration-75"
                                style={{ width: `${progress}%` }}
                            />
                        </motion.div>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};

export default Preloader;
