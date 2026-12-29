'use client';

import { Tool, ToolCard } from '@/components/atoms';
import { Section } from '@/components/molecules';
import { FC, useCallback, useEffect, useState } from 'react';

export interface StoreSection {
  id?: string;
  label: string;
  items: Tool[];
}

export interface AppsStoreTemplateProps {
  title: string;
  sections: StoreSection[];
  section?: string;
}

const formatToday = (): string =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

export const AppsStoreTemplate: FC<AppsStoreTemplateProps> = ({ title, sections, section }) => {
  const [today, setToday] = useState('');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setToday(formatToday());
  }, []);

  const toggleSection = useCallback((label: string) => {
    setOpenSections((prev) => ({ ...prev, [label]: !(prev[label] ?? true) }));
  }, []);

  const visibleSections = sections.filter(
    (s) => !section || s.id === section || s.label === section,
  );

  return (
    <div className='flex flex-col'>
      <main className='flex flex-col items-center px-8 py-12'>
        <p className='text-base-content/30 mb-2 font-mono text-xs tracking-widest uppercase'>
          {today}
        </p>
        <h1 className='mb-6 text-3xl font-thin tracking-tight'>{title}</h1>

        {visibleSections.map(({ label, items }) => (
          <Section
            key={label}
            label={label}
            count={items.length}
            open={openSections[label] ?? true}
            onToggle={() => toggleSection(label)}>
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3'>
              {items.map((tool) => (
                <div key={tool.label}>
                  <ToolCard {...tool} />
                </div>
              ))}
            </div>
          </Section>
        ))}
      </main>
    </div>
  );
};
AppsStoreTemplate.displayName = 'AppsStoreTemplate';
