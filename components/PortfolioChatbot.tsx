'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MdChatBubbleOutline, MdClose, MdRefresh, MdSend } from 'react-icons/md';

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

const SESSION_STORAGE_KEY = 'aisma_portfolio_chat_v1';
const QUOTA_STORAGE_KEY = 'aisma_portfolio_chat_quota_v1';
const GREETING_BUBBLE_DISMISSED_KEY = 'aisma_portfolio_chat_bubble_dismissed_v1';
const MAX_SESSION_QUESTIONS = 10;
const QUOTA_WINDOW_MS = 60 * 60 * 1000;

const INITIAL_GREETING: ChatMessage = {
    role: 'assistant',
    content:
        "Hi! I'm Aisma's portfolio assistant. Ask me anything about her AI/RAG projects, work experience, tech stack, or how to reach her.",
};

const QUICK_PROMPTS = [
    'What tech stack & metrics has she achieved?',
    'How can I contact Aisma?',
];

function renderInlineMarkdown(text: string, keyPrefix: string): React.ReactNode {
    const tokenRegex =
        /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)|\*\*([^*\n]+?)\*\*|`([^`\n]+?)`|\*([^*\n]+?)\*|(https?:\/\/[^\s<]+|mailto:[^\s<]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

    const nodes: React.ReactNode[] = [];
    let lastIndex = 0;
    let partIndex = 0;

    for (const match of text.matchAll(tokenRegex)) {
        const matchStart = match.index ?? 0;
        if (matchStart > lastIndex) {
            nodes.push(
                <React.Fragment key={`${keyPrefix}-t-${partIndex++}`}>
                    {text.slice(lastIndex, matchStart)}
                </React.Fragment>
            );
        }

        const [, linkLabel, linkHref, boldText, codeText, italicText, bareToken] = match;

        if (linkLabel && linkHref) {
            const isMailto = /^mailto:/i.test(linkHref);
            nodes.push(
                <a
                    key={`${keyPrefix}-a-${partIndex++}`}
                    href={linkHref}
                    target={isMailto ? undefined : '_blank'}
                    rel={isMailto ? undefined : 'noopener noreferrer'}
                    className="underline underline-offset-2 text-violet-600 dark:text-violet-300 hover:opacity-80 break-words"
                >
                    {linkLabel}
                </a>
            );
        } else if (boldText !== undefined) {
            nodes.push(
                <strong
                    key={`${keyPrefix}-b-${partIndex++}`}
                    className="font-semibold text-black dark:text-white"
                >
                    {renderInlineMarkdown(boldText, `${keyPrefix}-bi-${partIndex}`)}
                </strong>
            );
        } else if (codeText !== undefined) {
            nodes.push(
                <code
                    key={`${keyPrefix}-c-${partIndex++}`}
                    className="px-1 py-0.5 rounded bg-black/[0.06] dark:bg-violet-500/20 text-[11px] font-mono text-violet-700 dark:text-violet-200"
                >
                    {codeText}
                </code>
            );
        } else if (italicText !== undefined) {
            nodes.push(
                <em key={`${keyPrefix}-i-${partIndex++}`} className="italic">
                    {italicText}
                </em>
            );
        } else if (bareToken) {
            const trailingMatch = bareToken.match(/[.,;!?)]+$/);
            const cleanToken = trailingMatch
                ? bareToken.slice(0, bareToken.length - trailingMatch[0].length)
                : bareToken;
            const trailing = trailingMatch ? trailingMatch[0] : '';

            if (/^https?:\/\//i.test(cleanToken)) {
                nodes.push(
                    <a
                        key={`${keyPrefix}-u-${partIndex++}`}
                        href={cleanToken}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2 text-violet-600 dark:text-violet-300 hover:opacity-80 break-all"
                    >
                        {cleanToken}
                    </a>
                );
            } else if (/^mailto:/i.test(cleanToken)) {
                nodes.push(
                    <a
                        key={`${keyPrefix}-m-${partIndex++}`}
                        href={cleanToken}
                        className="underline underline-offset-2 text-violet-600 dark:text-violet-300 hover:opacity-80 break-all"
                    >
                        {cleanToken.replace(/^mailto:/i, '')}
                    </a>
                );
            } else {
                nodes.push(
                    <a
                        key={`${keyPrefix}-e-${partIndex++}`}
                        href={`mailto:${cleanToken}`}
                        className="underline underline-offset-2 text-violet-600 dark:text-violet-300 hover:opacity-80 break-all"
                    >
                        {cleanToken}
                    </a>
                );
            }

            if (trailing) {
                nodes.push(
                    <React.Fragment key={`${keyPrefix}-tr-${partIndex++}`}>
                        {trailing}
                    </React.Fragment>
                );
            }
        }

        lastIndex = matchStart + match[0].length;
    }

    if (lastIndex < text.length) {
        nodes.push(
            <React.Fragment key={`${keyPrefix}-t-${partIndex++}`}>
                {text.slice(lastIndex)}
            </React.Fragment>
        );
    }

    return nodes.length > 0 ? nodes : text;
}

function renderFormattedMessage(text: string): React.ReactNode {
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    const blocks: React.ReactNode[] = [];
    let listType: 'ul' | 'ol' | null = null;
    let listItems: string[] = [];

    const flushList = () => {
        if (!listType || listItems.length === 0) return;
        const key = `list-${blocks.length}`;
        const items = listItems.map((item, idx) => (
            <li key={`${key}-li-${idx}`} className="leading-relaxed">
                {renderInlineMarkdown(item, `${key}-li-${idx}`)}
            </li>
        ));
        if (listType === 'ul') {
            blocks.push(
                <ul key={key} className="list-disc pl-4 space-y-1">
                    {items}
                </ul>
            );
        } else {
            blocks.push(
                <ol key={key} className="list-decimal pl-4 space-y-1">
                    {items}
                </ol>
            );
        }
        listType = null;
        listItems = [];
    };

    lines.forEach((rawLine, lineIdx) => {
        const line = rawLine.trim();
        if (!line) {
            flushList();
            return;
        }

        const headingMatch = line.match(/^#{1,3}\s+(.+)$/);
        if (headingMatch) {
            flushList();
            blocks.push(
                <p
                    key={`h-${lineIdx}`}
                    className="font-semibold text-black dark:text-white leading-snug"
                >
                    {renderInlineMarkdown(headingMatch[1], `h-${lineIdx}`)}
                </p>
            );
            return;
        }

        const ulMatch = line.match(/^[-*•]\s+(.+)$/);
        if (ulMatch) {
            if (listType !== 'ul') {
                flushList();
                listType = 'ul';
            }
            listItems.push(ulMatch[1]);
            return;
        }

        const olMatch = line.match(/^\d+\.\s+(.+)$/);
        if (olMatch) {
            if (listType !== 'ol') {
                flushList();
                listType = 'ol';
            }
            listItems.push(olMatch[1]);
            return;
        }

        flushList();
        blocks.push(
            <p key={`p-${lineIdx}`} className="leading-relaxed">
                {renderInlineMarkdown(line, `p-${lineIdx}`)}
            </p>
        );
    });

    flushList();

    return <div className="space-y-1.5 break-words">{blocks}</div>;
}

interface PortfolioChatbotProps {
    isOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export default function PortfolioChatbot({ isOpen: controlledIsOpen, onOpenChange }: PortfolioChatbotProps) {
    const [internalIsOpen, setInternalIsOpen] = useState(false);
    const isOpen = controlledIsOpen ?? internalIsOpen;
    const setIsOpen = (next: boolean | ((prev: boolean) => boolean)) => {
        const resolved = typeof next === 'function' ? next(isOpen) : next;
        if (onOpenChange) {
            onOpenChange(resolved);
        } else {
            setInternalIsOpen(resolved);
        }
    };
    const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [remaining, setRemaining] = useState<number>(MAX_SESSION_QUESTIONS);
    const [resetAt, setResetAt] = useState<number | null>(null);
    const [nowTs, setNowTs] = useState<number>(() => Date.now());
    const [showBubble, setShowBubble] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const toggleButtonRef = useRef<HTMLButtonElement>(null);

    const syncQuota = (nextRemaining: number, nextResetAt: number | null) => {
        setRemaining(nextRemaining);
        setResetAt(nextResetAt);
        setNowTs(Date.now());
        try {
            if (nextResetAt === null) {
                localStorage.removeItem(QUOTA_STORAGE_KEY);
            } else {
                localStorage.setItem(
                    QUOTA_STORAGE_KEY,
                    JSON.stringify({ remaining: nextRemaining, resetAt: nextResetAt })
                );
            }
        } catch {
            // Ignore localStorage write errors
        }
    };

    // Load session-only chat history & client quota state
    useEffect(() => {
        try {
            const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    setMessages(parsed);
                }
            }
        } catch {
            // Ignore sessionStorage read errors
        }

        try {
            const savedQuota = localStorage.getItem(QUOTA_STORAGE_KEY);
            if (savedQuota) {
                const parsed = JSON.parse(savedQuota);
                if (
                    parsed &&
                    typeof parsed.remaining === 'number' &&
                    typeof parsed.resetAt === 'number'
                ) {
                    if (Date.now() >= parsed.resetAt) {
                        localStorage.removeItem(QUOTA_STORAGE_KEY);
                    } else {
                        setRemaining(Math.max(0, Math.min(MAX_SESSION_QUESTIONS, parsed.remaining)));
                        setResetAt(parsed.resetAt);
                        setNowTs(Date.now());
                    }
                }
            }
        } catch {
            // Ignore localStorage read errors
        }
    }, []);

    // Periodically refresh countdown & auto-restore quota once window expires
    useEffect(() => {
        if (!isOpen || resetAt === null) return;

        const interval = setInterval(() => {
            const current = Date.now();
            setNowTs(current);
            if (current >= resetAt) {
                syncQuota(MAX_SESSION_QUESTIONS, null);
            }
        }, 15000);

        return () => clearInterval(interval);
    }, [isOpen, resetAt]);

    const isLimitReached = remaining <= 0 && resetAt !== null && nowTs < resetAt;
    const minutesLeft = resetAt ? Math.max(1, Math.ceil((resetAt - nowTs) / 60000)) : 60;
    const resetLabel = minutesLeft >= 60 ? '1h' : `${minutesLeft}m`;
    const resetLongLabel = minutesLeft >= 60 ? '1 hour' : `${minutesLeft} min`;

    const dismissBubble = () => {
        setShowBubble(false);
        try {
            sessionStorage.setItem(GREETING_BUBBLE_DISMISSED_KEY, '1');
        } catch {
            // Ignore sessionStorage errors
        }
    };

    // Show floating greeting bubble gently after load if not dismissed in this session
    useEffect(() => {
        try {
            if (sessionStorage.getItem(GREETING_BUBBLE_DISMISSED_KEY) === '1') {
                return;
            }
        } catch {
            // Ignore sessionStorage errors
        }

        const timer = setTimeout(() => {
            setShowBubble(true);
        }, 1800);

        return () => clearTimeout(timer);
    }, []);

    // Automatically hide & dismiss floating bubble once chatbot is opened
    useEffect(() => {
        if (isOpen) {
            dismissBubble();
        }
    }, [isOpen]);

    // Persist session-only chat history
    useEffect(() => {
        try {
            sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(messages));
        } catch {
            // Ignore sessionStorage write errors
        }
    }, [messages]);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isLoading, isOpen]);

    // Focus input, Escape handler & click-outside auto-close when open
    useEffect(() => {
        if (!isOpen) return;

        const timer = setTimeout(() => inputRef.current?.focus(), 120);
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };
        const handleClickOutside = (e: MouseEvent | TouchEvent) => {
            const target = e.target as Node | null;
            if (!target) return;
            if (dialogRef.current?.contains(target) || toggleButtonRef.current?.contains(target)) {
                return;
            }
            setIsOpen(false);
        };

        window.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('touchstart', handleClickOutside);

        return () => {
            clearTimeout(timer);
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, [isOpen]);

    const sendMessage = async (rawText: string) => {
        const trimmed = rawText.trim();
        if (!trimmed || isLoading || isLimitReached) return;

        const userMsg: ChatMessage = { role: 'user', content: trimmed };
        const nextMessages = [...messages, userMsg];
        setMessages(nextMessages);
        setInput('');
        setIsLoading(true);

        try {
            const payloadMessages = nextMessages
                .filter((_, idx) => idx > 0 || nextMessages[0].role === 'user')
                .slice(-8);

            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: payloadMessages }),
            });

            const data = await res.json().catch(() => ({}));

            if (data.rateLimit && typeof data.rateLimit.remaining === 'number') {
                syncQuota(
                    Math.max(0, data.rateLimit.remaining),
                    typeof data.rateLimit.resetAt === 'number'
                        ? data.rateLimit.resetAt
                        : Date.now() + QUOTA_WINDOW_MS
                );
            } else if (res.ok && data.reply) {
                syncQuota(
                    Math.max(0, remaining - 1),
                    resetAt ?? Date.now() + QUOTA_WINDOW_MS
                );
            }

            if (!res.ok || !data.reply) {
                setMessages((prev) => [
                    ...prev,
                    {
                        role: 'assistant',
                        content:
                            data.error ||
                            'Maaf, asisten sedang tidak tersedia saat ini. Silakan hubungi aismanurlaili@gmail.com.',
                    },
                ]);
            } else {
                setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
            }
        } catch {
            setMessages((prev) => [
                ...prev,
                {
                    role: 'assistant',
                    content:
                        'Koneksi bermasalah. Silakan coba lagi atau hubungi aismanurlaili@gmail.com.',
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setMessages([INITIAL_GREETING]);
        try {
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
        } catch {
            // Ignore storage errors
        }
    };

    const showQuickPrompts = messages.length === 1 && !isLoading && !isLimitReached;

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="false"
                        aria-label="Aisma Portfolio Assistant"
                        initial={{ opacity: 0, y: 16, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 16, scale: 0.96 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[370px] h-[480px] max-h-[72vh] rounded-2xl bg-[#f5f5f5] dark:bg-[#1a1523] border border-black/10 dark:border-violet-500/60 shadow-2xl dark:shadow-[0_16px_44px_-8px_rgba(124,58,237,0.5),0_0_0_1px_rgba(139,92,246,0.35)] flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-black/10 dark:border-violet-500/20 bg-white/80 dark:bg-[#120f16]/90 backdrop-blur-sm">
                            <div className="flex items-center gap-2.5">
                                <img
                                    src="/favicon.ico"
                                    alt="Aisma Assistant"
                                    className="w-7 h-7 rounded-full object-cover border border-black/10 dark:border-violet-500/40 bg-white dark:bg-[#1a1523] shrink-0"
                                />
                                <div className="h-7 flex flex-col justify-center">
                                    <h3 className="text-[13px] font-bold text-black dark:text-white leading-[1.15] m-0">
                                        Aisma Assistant
                                    </h3>
                                    <p className="flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 leading-[1.15] m-0">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" aria-hidden="true" />
                                        <span>Online</span>
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    title="Reset conversation"
                                    aria-label="Reset conversation"
                                    className="p-1.5 rounded-lg text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                    <MdRefresh size={17} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    aria-label="Close assistant"
                                    className="p-1.5 rounded-lg text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                    <MdClose size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Messages Body */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 modal-scroll">
                            {messages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${msg.role === 'user'
                                                ? 'bg-violet-600 text-white rounded-br-sm whitespace-pre-wrap'
                                                : 'bg-white dark:bg-[#241e33] text-black/90 dark:text-white/90 border border-black/10 dark:border-violet-500/25 rounded-bl-sm break-words'
                                            }`}
                                    >
                                        {msg.role === 'assistant'
                                            ? renderFormattedMessage(msg.content)
                                            : msg.content}
                                    </div>
                                </div>
                            ))}

                            {showQuickPrompts && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    {QUICK_PROMPTS.map((prompt) => (
                                        <button
                                            key={prompt}
                                            type="button"
                                            onClick={() => sendMessage(prompt)}
                                            className="text-left text-[11px] font-medium px-2.5 py-1.5 rounded-xl bg-violet-100/80 dark:bg-[#2a213d] border border-violet-300/70 dark:border-violet-500/40 text-violet-800 dark:text-violet-200 hover:bg-violet-200/80 dark:hover:bg-violet-600/30 transition-colors cursor-pointer"
                                        >
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white dark:bg-[#241e33] border border-black/10 dark:border-violet-500/25 rounded-2xl rounded-bl-sm px-3.5 py-2.5 flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce" />
                                        <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce [animation-delay:0.15s]" />
                                        <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce [animation-delay:0.3s]" />
                                    </div>
                                </div>
                            )}

                            {isLimitReached && (
                                <div className="rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-300/60 dark:border-amber-500/40 px-3 py-2 text-[11px] leading-relaxed text-amber-900 dark:text-amber-200">
                                    You&apos;ve reached the {MAX_SESSION_QUESTIONS}-question limit for this session. Try again in ~{resetLongLabel} or reach Aisma directly at{' '}
                                    <a
                                        href="mailto:aismanurlaili@gmail.com"
                                        className="underline font-medium hover:opacity-80"
                                    >
                                        aismanurlaili@gmail.com
                                    </a>
                                    .
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Form & Session Quota Bar */}
                        <div className="border-t border-black/10 dark:border-violet-500/20 bg-white/80 dark:bg-[#120f16]/90">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    sendMessage(input);
                                }}
                                className="px-3 pt-2.5 pb-1.5 flex items-center gap-2"
                            >
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    maxLength={500}
                                    disabled={isLimitReached || isLoading}
                                    placeholder={
                                        isLimitReached
                                            ? `Limit reached · resets in ~${resetLabel}`
                                            : "Ask about Aisma's skills or projects..."
                                    }
                                    className="flex-1 bg-black/[0.04] dark:bg-white/[0.06] border border-black/10 dark:border-violet-500/25 rounded-xl px-3 py-2 text-xs text-black dark:text-white placeholder:text-black/40 dark:placeholder:text-white/40 focus:outline-none focus:border-violet-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                                <button
                                    type="submit"
                                    disabled={!input.trim() || isLoading || isLimitReached}
                                    aria-label="Send message"
                                    className="p-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors cursor-pointer"
                                >
                                    <MdSend size={16} />
                                </button>
                            </form>

                            <div className="px-3.5 pb-2 flex items-center text-[10px] text-black/50 dark:text-white/50 select-none">
                                <span
                                    className={
                                        remaining <= 2
                                            ? 'text-amber-600 dark:text-amber-400 font-medium'
                                            : undefined
                                    }
                                >
                                    {isLimitReached
                                        ? `0/${MAX_SESSION_QUESTIONS} left · resets in ~${resetLabel}`
                                        : `${remaining}/${MAX_SESSION_QUESTIONS} questions left`}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Greeting Bubble above Toggle Button */}
            <AnimatePresence>
                {showBubble && !isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.94 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                        className="fixed bottom-[88px] right-6 z-40"
                    >
                        <button
                            type="button"
                            onClick={() => setIsOpen(true)}
                            className="relative flex items-center px-3.5 py-2 rounded-2xl bg-white dark:bg-[#241e33] text-black dark:text-white border border-black/10 dark:border-violet-500/50 shadow-lg dark:shadow-[0_10px_28px_-6px_rgba(124,58,237,0.45)] hover:-translate-y-0.5 hover:text-violet-600 dark:hover:text-violet-300 transition-all duration-200 cursor-pointer"
                        >
                            <span className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap">
                                <span>Hi! Ask me anything</span>
                                <motion.span
                                    animate={{ rotate: [0, 14, -6, 12, 0] }}
                                    transition={{
                                        duration: 1.3,
                                        repeat: Infinity,
                                        repeatDelay: 3.5,
                                        ease: 'easeInOut',
                                    }}
                                    className="inline-block origin-[70%_70%]"
                                    aria-hidden="true"
                                >
                                    👋
                                </motion.span>
                            </span>
                            {/* Tail pointing down toward chatbot icon */}
                            <span
                                aria-hidden="true"
                                className="absolute -bottom-1.5 right-[22px] w-3 h-3 rotate-45 bg-white dark:bg-[#241e33] border-r border-b border-black/10 dark:border-violet-500/50"
                            />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Toggle Button */}
            <button
                ref={toggleButtonRef}
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-label={isOpen ? 'Close portfolio assistant' : 'Open portfolio assistant'}
                aria-expanded={isOpen}
                className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/30 border border-violet-500 flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
            >
                {isOpen ? <MdClose size={24} /> : <MdChatBubbleOutline size={24} />}
            </button>
        </>
    );
}
