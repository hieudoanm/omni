import { describe, expect, it } from 'vitest';
import { yaml2pdfMake, safe } from '../yaml2pdfmake.service';

const FULL_YAML = `
resume:
  theme: modern
  ats:
    keywords: [TypeScript, React]
  info:
    name: Jane Doe
    title: Engineer
    mobile: '123'
    email: j@x.com
    website: https://x.test
    address: Hanoi
  social_networks:
    - platform: GitHub
      username: jane
  personal_statement: I love TypeScript and React deeply.
  sections:
    experiences:
      - company: Acme
        position: Dev
        start_date: '2020'
        end_date: '2023'
        location: Hanoi
        highlights:
          - Built TypeScript systems
          - Shipped product
      - company: Beta
        position: Intern
        start_date: '2019'
    education:
      - institution: Uni
        degree: BSc
        field: CS
        start_date: '2015'
        end_date: '2019'
        gpa: '3.9'
        highlights:
          - Honor roll
    projects:
      - name: Proj
        url: https://p.test
        description: A React project
        highlights:
          - Did things
    skills:
      - category: Languages
        items: [TS, Go]
    languages:
      - language: English
        fluency: Native
    awards:
      - title: Best
        issuer: Org
        date: '2021'
    certifications:
      - name: Cert
        issuer: Auth
        date: '2022'
    publications:
      - title: Paper
        venue: Journal
        date: '2023'
    references:
      - name: Ref Person
        contact: ref@x.com
`;

describe('yaml2pdfMake', () => {
  it('builds a full document with every section', () => {
    const doc = yaml2pdfMake(FULL_YAML) as never as { content: unknown[]; styles: unknown };
    expect(doc.content.length).toBeGreaterThan(3);
    expect(doc.styles).toBeTruthy();
  });

  it('handles minimal resumes', () => {
    const minimal = `
resume:
  info:
    name: Solo
    title: Dev
  sections: {}
`;
    const doc = yaml2pdfMake(minimal) as never as { content: unknown[] };
    expect(doc.content.length).toBeGreaterThan(0);
  });

  it('supports all theme variants', () => {
    for (const theme of ['classic', 'modern', 'contrast']) {
      const yaml = `
resume:
  theme: ${theme}
  info:
    name: T
    title: D
  sections: {}
`;
      expect(() => yaml2pdfMake(yaml)).not.toThrow();
    }
  });

  it('handles entries with only end dates and missing optional fields', () => {
    const yaml = `
resume:
  info:
    name: T
    title: D
  sections:
    experiences:
      - company: X
        position: Y
        end_date: '2020'
    education:
      - institution: U
        degree: D
`;
    expect(() => yaml2pdfMake(yaml)).not.toThrow();
  });

  it('safe() passes through arrays and defaults undefined', () => {
    expect(safe(undefined)).toEqual([]);
    expect(safe([1, 2])).toEqual([1, 2]);
  });
});
