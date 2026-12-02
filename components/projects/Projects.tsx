'use client';
import { project } from "@/types/main";
import { useMemo, useState } from "react";
import { Link } from "react-scroll";
import { motion, AnimatePresence } from "framer-motion";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";

interface Props {
    projectsData: project[]
}

const Projects = ({ projectsData }: Props) => {
    const projects = projectsData || [];

    const categories = useMemo(
        () => Array.from(new Set(projects.map((s) => s.category))),
        [projects]
    );

    const [category, setCategory] = useState(categories[0] || "");
    const [viewAll, setViewAll] = useState(false);
    const [selectedProject, setSelectedProject] = useState<project | null>(null);

    const filteredProjects = useMemo(() => {
        if (!category) return projects;
        return projects.filter((p: project) => p.category.toLowerCase() === category.toLowerCase());
    }, [projects, category]);

    const filterProjects = (cat: string) => {
        setViewAll(false);
        setCategory(cat);
    };

    const selectedIndex = selectedProject
        ? filteredProjects.findIndex((p) => p.name === selectedProject.name)
        : -1;

    return (
        <section
            id="project"
            className="py-16 md:py-20 bg-[#ece8f5] dark:bg-[#1a1523] text-black dark:text-white transition-colors duration-300"
        >
            <div className="container">

                {/* ── Two-column header ── */}
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 md:gap-12 mb-8 md:mb-12">

                    {/* Left: strip + label + big heading */}
                    <motion.div
                        initial={{ opacity: 0, filter: "blur(12px)", y: 18 }}
                        whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                        className="flex flex-col gap-3"
                    >
                        <div className="flex items-center gap-3">
                            <span
                                aria-hidden="true"
                                className="block w-8 h-[2px] bg-violet-600 dark:bg-violet-400 rounded-full flex-shrink-0"
                            />
                            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-violet-600 dark:text-violet-400">
                                Projects
                            </span>
                        </div>
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight text-black dark:text-white">
                            Things I've
                        </h2>
                        <p className="text-4xl md:text-5xl lg:text-6xl font-serif italic font-normal text-violet-600 dark:text-violet-400 mt-2 leading-[1.2] tracking-tight">
                            Built & Shipped
                        </p>
                    </motion.div>

                    {/* Right: subtitle */}
                    <motion.p
                        initial={{ opacity: 0, filter: "blur(12px)", y: 18 }}
                        whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
                        className="text-sm md:text-base text-black/75 dark:text-white/75 max-w-xs md:max-w-[360px] md:text-right leading-relaxed flex-shrink-0"
                    >
                        A curated showcase of applications and digital experiences.
                    </motion.p>
                </div>

                {/* ── Category Filter Tabs ── */}
                <div className="flex w-full sm:inline-flex sm:w-auto items-center p-[3px] bg-violet-100/50 dark:bg-violet-900/20 border border-violet-300 dark:border-violet-700 rounded-full mb-6 overflow-x-auto max-w-full scroll-hide">
                    {categories.map((c: string = "") => (
                        <button
                            type="button"
                            key={c}
                            onClick={() => filterProjects(c)}
                            className={`flex-1 sm:flex-initial px-5 py-1.5 text-xs font-semibold tracking-wide uppercase rounded-full whitespace-nowrap cursor-pointer transition-all duration-300 ${
                                category.toLowerCase() === c.toLowerCase()
                                    ? "bg-violet-600 text-white shadow-md"
                                    : "bg-transparent text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white"
                            }`}
                        >
                            {c}
                        </button>
                    ))}
                </div>

                {/* ── Project Grid ── */}
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-7">
                    {filteredProjects.slice(0, viewAll ? filteredProjects.length : 6).map((p: project, i: number) => (
                        <ProjectCard key={`${category}-${p.name}-${i}`} {...p} onClick={() => setSelectedProject(p)} />
                    ))}
                </div>

                {/* ── View All ── */}
                {filteredProjects.length > 6 && (
                    <ViewAll
                        scrollTo="project"
                        title={viewAll ? 'Show Less' : 'View All'}
                        handleClick={() => setViewAll(!viewAll)}
                    />
                )}
            </div>

            {/* ── Project Details Modal ── */}
            <AnimatePresence>
                {selectedProject && (
                    <ProjectModal
                        project={selectedProject}
                        onClose={() => setSelectedProject(null)}
                        onPrev={() => {
                            if (selectedIndex !== -1) {
                                const prevIndex = (selectedIndex - 1 + filteredProjects.length) % filteredProjects.length;
                                setSelectedProject(filteredProjects[prevIndex]);
                            }
                        }}
                        onNext={() => {
                            if (selectedIndex !== -1) {
                                const nextIndex = (selectedIndex + 1) % filteredProjects.length;
                                setSelectedProject(filteredProjects[nextIndex]);
                            }
                        }}
                        currentIndex={selectedIndex}
                        totalProjects={filteredProjects.length}
                    />
                )}
            </AnimatePresence>
        </section>
    )
}

export default Projects

export const ViewAll = ({ handleClick, title, scrollTo }: { handleClick: () => void, title: string, scrollTo: string }) => {
    return (
        <div className="flex justify-center mt-10">
            {title === 'View All' ? (
                <button
                    type="button"
                    onClick={handleClick}
                    className="px-6 py-2.5 rounded-full bg-violet-600 hover:bg-violet-700 hover:-translate-y-0.5 text-white text-sm font-semibold tracking-wide transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer"
                >
                    {title}
                </button>
            ) : (
                <Link
                    to={scrollTo}
                    className="px-6 py-2.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold tracking-wide cursor-pointer transition-all duration-200 shadow-md hover:shadow-lg"
                    offset={-60}
                    smooth={true}
                    duration={500}
                    onClick={handleClick}
                >{title}</Link>
            )}
        </div>
    )
}
