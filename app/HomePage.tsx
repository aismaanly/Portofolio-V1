'use client';
import { data } from "@/types/main";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/skills/Skills";
import Projects from "@/components/projects/Projects";
import Experiences from "@/components/experiences/Experiences";
import Certifications from "@/components/projects/Certifications";
import Contact from "@/components/Contact";
import Header from "./Header";

import { useCallback, useEffect, useState } from "react";
import Preloader from "@/components/Preloader";
import PortfolioChatbot from "@/components/PortfolioChatbot";

interface Props {
    data: data,
}

const HomePage = ({ data }: Props) => {
    const [heroVisible, setHeroVisible] = useState(true);
    const [footerRevealed, setFooterRevealed] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isPdfOpen, setIsPdfOpen] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const handlePreloaderComplete = useCallback(() => {
        setLoading(false);
    }, []);

    const handleOpenCv = useCallback(() => {
        setIsPdfOpen(true);
    }, []);

    const handleCloseCv = useCallback(() => {
        setIsPdfOpen(false);
    }, []);

    const handleOpenChat = useCallback(() => {
        setIsChatOpen(true);
    }, []);

    useEffect(() => {
        let ticking = false;

        const handleScroll = () => {
            ticking = false;
            const scrollY = window.scrollY;
            setHeroVisible(scrollY < window.innerHeight * 0.7);

            const docHeight = document.documentElement.scrollHeight;
            const winHeight = window.innerHeight;
            const threshold = docHeight - winHeight * 1.35;
            setFooterRevealed(scrollY > threshold);
        };

        const onScroll = () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(handleScroll);
            }
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const hasResume = Boolean(data.about?.resumeUrl?.trim());

    return (
        <>
            <Header logo={data.main.name} />
            <Hero
                mainData={data.main}
                visible={heroVisible}
                startAnimation={!loading}
            />

            {/* Main scrollable content container */}
            <div className="relative z-20 bg-[#f5f5f5] dark:bg-[#120f16] mb-[100vh]" data-scroll-content>
                <About
                    aboutData={data.about}
                    name={data.main.name}
                    projectsCount={data.projects && data.projects.length > 0 ? data.projects.length - 1 : 0}
                    certificationsCount={data.certifications && data.certifications.length > 0 ? data.certifications.length - 1 : 0}
                    isPdfOpen={isPdfOpen}
                    onOpenPdf={handleOpenCv}
                    onClosePdf={handleCloseCv}
                />
                <Skills skillData={data.skills} />
                <Projects projectsData={data.projects} />
                <Experiences experienceData={data.experiences} volunteerData={data.volunteers || []} educationData={data.educations || []} />
                <Certifications certificationsData={data.certifications || []} />
            </div>

            {/* Fixed parallax contact footer */}
            <Contact
                contact={data.contact || data.socials}
                resumeUrl={data.about.resumeUrl}
                name={data.main.name}
                visible={footerRevealed}
                onOpenCv={hasResume ? handleOpenCv : undefined}
                onOpenChat={handleOpenChat}
            />

            {/* Portfolio AI Assistant Widget */}
            {!loading && <PortfolioChatbot isOpen={isChatOpen} onOpenChange={setIsChatOpen} />}

            {/* Fullscreen Intro Preloader */}
            {loading && <Preloader onComplete={handlePreloaderComplete} />}
        </>
    )
}

export default HomePage
