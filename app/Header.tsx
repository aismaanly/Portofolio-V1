'use client';
import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { Link as ScrollLink } from 'react-scroll'
import { FiSun, FiMoon } from 'react-icons/fi'

const NAV_ITEMS = [
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'project', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'certification', label: 'Certifications' },
] as const;

export default function Header({ logo }: { logo: string }) {
    const [navCollapse, setNavCollapse] = useState(true)
    const [scrolled, setScrolled] = useState(false)
    const [activeNav, setActiveNav] = useState<string>('')
    const { setTheme, resolvedTheme } = useTheme()
    const [mounted, setMounted] = useState(false)

    const brandName = (logo?.split(' ')[0] || 'AISMA').toUpperCase();

    useEffect(() => {
        setMounted(true)

        const HEADER_H = 64
        let ticking = false

        const updateScroll = () => {
            ticking = false
            const docHeight = document.documentElement.scrollHeight
            const winHeight = window.innerHeight
            const contactInView = window.scrollY >= docHeight - winHeight - 50 && window.scrollY > 100

            const headerMidpoint = HEADER_H / 2
            const inSection = (id: string) => {
                const rect = document.getElementById(id)?.getBoundingClientRect()
                return Boolean(rect && rect.top <= headerMidpoint && rect.bottom > headerMidpoint)
            }

            if (contactInView) {
                setActiveNav('contact')
            } else {
                const matched = [...NAV_ITEMS].reverse().find((item) => inSection(item.id))
                if (matched) {
                    setActiveNav(matched.id)
                } else {
                    const aboutRect = document.getElementById('about')?.getBoundingClientRect()
                    if (aboutRect && aboutRect.top > HEADER_H) {
                        setActiveNav('')
                    }
                }
            }

            setScrolled(window.scrollY > 20)
        }

        const onScroll = () => {
            if (!ticking) {
                ticking = true
                requestAnimationFrame(updateScroll)
            }
        }

        window.addEventListener('scroll', onScroll, { passive: true })
        updateScroll()
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    const scrollToContact = () => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })
        setNavCollapse(true)
    }

    const isDark = mounted && resolvedTheme === 'dark';

    const getHeaderClass = () => {
        if (!scrolled) {
            return 'bg-transparent backdrop-blur-none border-b border-transparent shadow-none text-black dark:text-white';
        }
        const bgClass = isDark ? 'bg-[#120f16]/80' : 'bg-white/80';
        return `${bgClass} backdrop-blur-md border-b border-black/10 dark:border-white/10 shadow-lg text-black dark:text-white`;
    }

    const themeToggleClass = 'hover:bg-black/10 dark:hover:bg-white/20 p-1.5 rounded-full cursor-pointer transition-colors bg-transparent border-0 text-inherit'

    const getNavActiveClass = (nav: string) => {
        const baseClass = 'transition-colors cursor-pointer'
        const activeClass = 'text-violet-700 dark:text-violet-400'
        const inactiveClass = 'hover:text-violet-600 dark:hover:text-violet-400'
        return activeNav === nav ? `${baseClass} ${activeClass}` : `${baseClass} ${inactiveClass}`
    }

    const toggleTheme = () => {
        setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
    }

    return (
        <header className={`transition-all duration-300 ${getHeaderClass()} z-30 min-w-full flex flex-col fixed`}>
            <nav className='lg:w-11/12 2xl:w-4/5 w-full md:px-6 2xl:px-0 mx-auto py-4 hidden sm:flex items-center justify-between'>

                <Link href={'/'} className="transition-colors duration-300 pl-4">
                    <span className='text-xl font-bold tracking-tighter text-violet-600 dark:text-violet-500'>{brandName}</span>
                </Link>

                <ul className='flex items-center gap-8 pr-8'>
                    {NAV_ITEMS.map((item) => (
                        <li key={item.id}>
                            <ScrollLink
                                className={getNavActiveClass(item.id)}
                                to={item.id}
                                offset={-20}
                                smooth={true}
                                duration={500}
                                isDynamic={true}
                            >
                                {item.label}
                            </ScrollLink>
                        </li>
                    ))}
                    <li>
                        <button
                            type="button"
                            onClick={scrollToContact}
                            className={`${getNavActiveClass('contact')} bg-transparent border-0 font-inherit text-inherit p-0`}
                        >
                            Contact
                        </button>
                    </li>

                    {mounted && (
                        <li>
                            <button
                                type="button"
                                onClick={toggleTheme}
                                aria-label="Toggle dark mode"
                                className={themeToggleClass}
                            >
                                {isDark ? <FiSun /> : <FiMoon />}
                            </button>
                        </li>
                    )}
                </ul>
            </nav>

            {/* Mobile nav bar */}
            <nav className='pl-6 pr-6 py-4 flex sm:hidden items-center justify-between'>
                <Link href={'/'} className="transition-colors duration-300">
                    <span className='text-xl font-bold tracking-tighter text-violet-600 dark:text-violet-500'>{brandName}</span>
                </Link>

                <div className='flex items-center gap-2'>
                    {mounted && (
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label="Toggle dark mode"
                            className={themeToggleClass}
                        >
                            {isDark ? <FiSun /> : <FiMoon />}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setNavCollapse(!navCollapse)}
                        aria-expanded={!navCollapse}
                        aria-label="Toggle navigation menu"
                        className="border border-neutral-300 dark:border-neutral-700 bg-transparent text-neutral-800 dark:text-neutral-200 rounded-lg px-3 py-1 text-[10px] font-sans tracking-widest uppercase hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer font-bold"
                    >
                        MENU
                    </button>
                </div>
            </nav>

            {/* Mobile Dropdown Menu */}
            <div className={`sm:hidden bg-[#f5f5f5]/95 dark:bg-[#120f16]/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 transition-all duration-300 ease-in-out overflow-hidden ${!navCollapse ? 'max-h-[380px] opacity-100 border-t border-neutral-200 dark:border-neutral-800' : 'max-h-0 opacity-0 pointer-events-none'
                }`}>
                <div className="flex flex-col p-6 gap-4">
                    {NAV_ITEMS.map((item) => (
                        <ScrollLink
                            key={item.id}
                            className="text-neutral-800 dark:text-neutral-200 hover:text-violet-600 dark:hover:text-violet-400 font-sans tracking-widest text-[11px] font-bold transition-colors uppercase cursor-pointer py-1.5"
                            to={item.id}
                            offset={-20}
                            smooth={true}
                            duration={500}
                            isDynamic={true}
                            onClick={() => setNavCollapse(true)}
                        >
                            {item.label}
                        </ScrollLink>
                    ))}
                    <button
                        type="button"
                        onClick={() => {
                            setNavCollapse(true);
                            scrollToContact();
                        }}
                        className="text-neutral-800 dark:text-neutral-200 hover:text-violet-600 dark:hover:text-violet-400 font-sans tracking-widest text-[11px] font-bold transition-colors uppercase cursor-pointer py-1.5 text-left bg-transparent border-none"
                    >
                        Contact
                    </button>
                </div>
            </div>

        </header>
    )
}
