import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { mockCategories } from '../../data/mockCategories';
import type { Category } from '../../types';

interface CategoryTabsProps {
  activeCategory: Category;
  categories?: Category[];
  onChange: (category: Category) => void;
}

export function CategoryTabs({ activeCategory, categories = mockCategories, onChange }: CategoryTabsProps) {
  const safeCategories = Array.isArray(categories) && categories.length > 0 ? categories : mockCategories;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  function updateScrollState() {
    const element = scrollRef.current;
    if (!element) {
      return;
    }

    const maxScrollLeft = element.scrollWidth - element.clientWidth;
    setCanScrollLeft(element.scrollLeft > 4);
    setCanScrollRight(element.scrollLeft < maxScrollLeft - 4);
  }

  function scrollCategories(direction: 'left' | 'right') {
    const element = scrollRef.current;
    if (!element) {
      return;
    }

    const scrollAmount = Math.max(180, Math.round(element.clientWidth * 0.72));
    element.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  }

  useEffect(() => {
    updateScrollState();
    const element = scrollRef.current;
    if (!element) {
      return undefined;
    }

    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(element);

    return () => resizeObserver.disconnect();
  }, [safeCategories]);

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-card to-transparent transition-opacity ${
          canScrollLeft ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-card to-transparent transition-opacity ${
          canScrollRight ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {canScrollLeft ? (
        <button
          aria-label="Kategorileri sola kaydır"
          className="absolute left-0 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-card/95 text-stone-200 shadow-soft transition hover:border-primary/60 hover:text-white md:flex"
          type="button"
          onClick={() => scrollCategories('left')}
        >
          <ChevronLeft size={16} />
        </button>
      ) : null}
      {canScrollRight ? (
        <button
          aria-label="Kategorileri sağa kaydır"
          className="absolute right-0 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-card/95 text-stone-200 shadow-soft transition hover:border-primary/60 hover:text-white md:flex"
          type="button"
          onClick={() => scrollCategories('right')}
        >
          <ChevronRight size={16} />
        </button>
      ) : null}
      <div
        ref={scrollRef}
        className="scrollbar-none flex snap-x gap-2 overflow-x-auto overscroll-x-contain scroll-smooth px-0.5 py-1 touch-pan-x"
        onScroll={updateScrollState}
      >
        {safeCategories.map((category) => (
          <button
            key={category}
            aria-pressed={activeCategory === category}
            className={`shrink-0 snap-start rounded-full border px-4 py-2 text-sm font-semibold transition ${
              activeCategory === category
                ? 'border-primary bg-primary text-white'
                : 'border-line bg-card text-muted hover:border-primary/60 hover:text-white'
            }`}
            onClick={() => onChange(category)}
            type="button"
          >
            {category}
          </button>
        ))}
      </div>
    </div>
  );
}
