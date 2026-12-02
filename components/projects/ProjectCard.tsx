import { project } from "@/types/main"
import Image from "next/image"
import Link from "next/link"
import { FaGithub, FaVideo, FaFileAlt } from "react-icons/fa"
import { BiLinkExternal } from "react-icons/bi"
import { motion } from 'framer-motion';

const cardVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: 'easeInOut' } }
};

interface ProjectCardProps extends project {
    onClick?: () => void;
}

const Project = ({ name, image, techstack, links, onClick }: ProjectCardProps) => {
    const displayImage = Array.isArray(image) ? image[0] : image;
    const hasImage = typeof displayImage === "string" && displayImage.trim() !== "";

    const visitUrl = links?.visit?.trim() || "";
    const codeUrl = links?.code?.trim() || "";
    const videoUrl = links?.video?.trim() || "";
    const reportUrl = links?.report?.trim() || "";
    const hasAnyLink = Boolean(visitUrl || codeUrl || videoUrl || reportUrl);

    return (
        <motion.div
            variants={cardVariants}
            initial='hidden'
            whileInView='visible'
            viewport={{ once: true, amount: 0.2 }}
            whileHover={{ y: -8, transition: { duration: 0.2, ease: "easeOut" } }}
            onClick={onClick}
            className={`flex flex-col gap-2 bg-white/80 dark:bg-[#201a2e]/80 backdrop-blur-sm rounded-2xl p-4 border border-black/20 dark:border-white/20 hover:border-violet-300 dark:hover:border-violet-700 shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.18)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.6),_0_2px_6px_rgba(168,85,247,0.1),_0_6px_12px_-3px_rgba(168,85,247,0.15)] dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.8),_0_4px_12px_rgba(168,85,247,0.2),_0_14px_24px_-4px_rgba(168,85,247,0.45)] transition-[border-color,box-shadow,background-color] duration-200 ease-out text-black dark:text-white select-none ${onClick ? 'cursor-pointer' : ''}`}>

            <div className="relative group rounded-xl bg-violet-50 dark:bg-[#221a33] overflow-hidden">
                {hasImage ? (
                    <Image
                        alt={name}
                        width={1000}
                        height={1000}
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        className="w-full h-48 object-cover object-top rounded-xl"
                        src={displayImage}
                    />
                ) : (
                    <div className="w-full h-48 rounded-xl bg-[#e5e0f0] dark:bg-[#130f1b] flex items-center justify-center text-black/40 dark:text-white/40 font-medium text-xs">
                        No Image Available
                    </div>
                )}
                {hasAnyLink &&
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="hidden md:flex absolute top-0 scale-x-0 group-hover:scale-100 transition-transform origin-left duration-200 ease-linear bg-gray-800 bg-opacity-60 w-full h-full rounded-xl items-center gap-4 justify-center"
                    >
                        {visitUrl &&
                            <Link href={visitUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${name}`} className="bg-white text-black p-2 rounded-lg hover:bg-black hover:text-white transition-all">
                                <BiLinkExternal size={20} />
                            </Link>
                        }
                        {codeUrl &&
                            <Link href={codeUrl} target="_blank" rel="noopener noreferrer" aria-label={`Source code for ${name}`} className="bg-white text-black p-2 rounded-lg hover:bg-black hover:text-white transition-all">
                                <FaGithub size={20} />
                            </Link>
                        }
                        {videoUrl &&
                            <Link href={videoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Demo video for ${name}`} className="bg-white text-black p-2 rounded-lg hover:bg-black hover:text-white transition-all">
                                <FaVideo size={20} />
                            </Link>
                        }
                        {reportUrl &&
                            <Link href={reportUrl} target="_blank" rel="noopener noreferrer" aria-label={`Report for ${name}`} className="bg-white text-black p-2 rounded-lg hover:bg-black hover:text-white transition-all">
                                <FaFileAlt size={20} />
                            </Link>
                        }
                    </div>
                }
            </div>

            <div className="my-2 flex flex-col gap-1.5 flex-1">
                <h3 className="text-base font-semibold leading-snug line-clamp-1">{name}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2"><span className="font-medium">Skills:</span> {techstack}</p>
            </div>

            {hasAnyLink && (
                <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex md:hidden items-center gap-2 pt-2 border-t border-black/5 dark:border-white/[0.06]"
                >
                    {visitUrl && (
                        <Link href={visitUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${name}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600 text-white text-[11px] font-medium">
                            <BiLinkExternal size={14} />
                            <span>Visit</span>
                        </Link>
                    )}
                    {codeUrl && (
                        <Link href={codeUrl} target="_blank" rel="noopener noreferrer" aria-label={`Source code for ${name}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/10 dark:bg-white/10 text-black dark:text-white text-[11px] font-medium">
                            <FaGithub size={14} />
                            <span>Code</span>
                        </Link>
                    )}
                    {videoUrl && (
                        <Link href={videoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Demo video for ${name}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/10 dark:bg-white/10 text-black dark:text-white text-[11px] font-medium">
                            <FaVideo size={14} />
                            <span>Video</span>
                        </Link>
                    )}
                    {reportUrl && (
                        <Link href={reportUrl} target="_blank" rel="noopener noreferrer" aria-label={`Report for ${name}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/10 dark:bg-white/10 text-black dark:text-white text-[11px] font-medium">
                            <FaFileAlt size={14} />
                            <span>Report</span>
                        </Link>
                    )}
                </div>
            )}

        </motion.div>
    )
}

export default Project
