'use client';

import React, { useEffect, useMemo, useRef, useState, ReactNode } from 'react';
import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import './ScrollReveal.css';

interface ScrollRevealProps {
  children: ReactNode;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  enableBlur?: boolean;
  baseOpacity?: number;
  baseRotation?: number;
  blurStrength?: number;
  containerClassName?: string;
  textClassName?: string;
  rotationEnd?: string;
  wordAnimationEnd?: string;
  highlightWords?: string[];
}

interface WordToken {
  text: string;
  isSpace: boolean;
  isHighlighted: boolean;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function tokenizeWithHighlights(text: string, highlightWords: string[]): WordToken[] {
  const ranges: Array<[number, number]> = [];
  const validPhrases = highlightWords
    .map((w) => w.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  if (validPhrases.length > 0 && text) {
    const pattern = new RegExp(`\\b(?:${validPhrases.map(escapeRegExp).join('|')})\\b`, 'gi');
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      ranges.push([match.index, match.index + match[0].length]);
    }
  }

  const parts = text.split(/(\s+)/);
  const tokens: WordToken[] = [];
  let cursor = 0;

  for (const part of parts) {
    if (!part) continue;
    const start = cursor;
    const end = cursor + part.length;
    cursor = end;

    if (/^\s+$/.test(part)) {
      tokens.push({ text: part, isSpace: true, isHighlighted: false });
      continue;
    }

    const isHighlighted = ranges.some(([rStart, rEnd]) => start < rEnd && end > rStart);
    tokens.push({ text: part, isSpace: false, isHighlighted });
  }

  return tokens;
}

interface RevealWordProps {
  word: string;
  isHighlighted: boolean;
  progress: MotionValue<number>;
  range: [number, number];
  baseOpacity: number;
  enableBlur: boolean;
  blurStrength: number;
}

const RevealWord: React.FC<RevealWordProps> = ({
  word,
  isHighlighted,
  progress,
  range,
  baseOpacity,
  enableBlur,
  blurStrength,
}) => {
  const opacity = useTransform(progress, range, [baseOpacity, 1]);
  const filter = useTransform(
    progress,
    range,
    enableBlur ? [`blur(${blurStrength}px)`, 'blur(0px)'] : ['blur(0px)', 'blur(0px)']
  );

  return (
    <motion.span
      style={enableBlur ? { opacity, filter } : { opacity }}
      className={`word ${isHighlighted ? 'about-highlight' : ''}`}
    >
      {word}
    </motion.span>
  );
};

const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  scrollContainerRef,
  enableBlur = true,
  baseOpacity = 0.15,
  baseRotation = 0,
  blurStrength = 4,
  containerClassName = '',
  textClassName = '',
  highlightWords = [],
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    const updateMobile = () => setIsMobile(mediaQuery.matches);
    updateMobile();
    mediaQuery.addEventListener('change', updateMobile);
    return () => mediaQuery.removeEventListener('change', updateMobile);
  }, []);

  const text = typeof children === 'string' ? children : '';

  const tokens = useMemo(
    () => tokenizeWithHighlights(text, highlightWords),
    [text, highlightWords]
  );

  const wordCount = useMemo(
    () => tokens.filter((t) => !t.isSpace).length,
    [tokens]
  );

  const { scrollYProgress } = useScroll(
    scrollContainerRef
      ? { target: containerRef, container: scrollContainerRef, offset: ['start 88%', 'end 62%'] }
      : { target: containerRef, offset: ['start 88%', 'end 62%'] }
  );

  const rotate = useTransform(scrollYProgress, [0, 1], [baseRotation, 0]);

  if (isMobile || prefersReducedMotion || typeof children !== 'string') {
    return (
      <div ref={containerRef} className={`scroll-reveal ${containerClassName}`}>
        <p className={`scroll-reveal-text ${textClassName}`}>
          {typeof children === 'string'
            ? tokens.map((token, index) =>
                token.isSpace ? (
                  token.text
                ) : token.isHighlighted ? (
                  <span className="about-highlight" key={index}>
                    {token.text}
                  </span>
                ) : (
                  <React.Fragment key={index}>{token.text}</React.Fragment>
                )
              )
            : children}
        </p>
      </div>
    );
  }

  let wordIdx = 0;

  return (
    <motion.div
      ref={containerRef}
      style={baseRotation !== 0 ? { rotate, transformOrigin: '0% 50%' } : undefined}
      className={`scroll-reveal ${containerClassName}`}
    >
      <p className={`scroll-reveal-text ${textClassName}`}>
        {tokens.map((token, index) => {
          if (token.isSpace) {
            return token.text;
          }
          const currentIdx = wordIdx++;
          const start = wordCount > 0 ? (currentIdx / wordCount) * 0.7 : 0;
          const end = Math.min(1, start + 0.3);
          return (
            <RevealWord
              key={index}
              word={token.text}
              isHighlighted={token.isHighlighted}
              progress={scrollYProgress}
              range={[start, end]}
              baseOpacity={baseOpacity}
              enableBlur={enableBlur}
              blurStrength={blurStrength}
            />
          );
        })}
      </p>
    </motion.div>
  );
};

export default ScrollReveal;
