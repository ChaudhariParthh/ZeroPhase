import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { HeroBlocksVisual, ZeroPhaseLockup, ZeroPhaseMark } from '@/components/brand';
import { Banner, ErrorSummary, StatusTag } from '@/components/ui';

describe('Phase 02 brand & UI primitives', () => {
  it('renders Concept 090 3-block mark separately from 4-block hero illustration', () => {
    const markHtml = renderToStaticMarkup(<ZeroPhaseMark />);
    expect(markHtml).toContain('aria-label="ZeroPhase"');
    expect(markHtml).not.toContain('04');

    const lockupHtml = renderToStaticMarkup(<ZeroPhaseLockup />);
    expect(lockupHtml).toContain('ZeroPhase');

    const heroHtml = renderToStaticMarkup(<HeroBlocksVisual />);
    expect(heroHtml).toContain('01');
    expect(heroHtml).toContain('02');
    expect(heroHtml).toContain('03');
    expect(heroHtml).toContain('04');
    expect(heroHtml).toContain('Idea');
    expect(heroHtml).toContain('with Prompts');
  });

  it('uses honest Done (Self-Reported) label for completed tasks', () => {
    const html = renderToStaticMarkup(<StatusTag status="completed" />);
    expect(html).toContain('Done (Self-Reported)');
    expect(html.toLowerCase()).not.toContain('verified');
  });

  it('renders accessible Banner and focusable ErrorSummary', () => {
    const bannerHtml = renderToStaticMarkup(
      <Banner tone="danger" title="Error">
        Try again.
      </Banner>,
    );
    expect(bannerHtml).toContain('role="alert"');
    expect(bannerHtml).toContain('Try again.');

    const errorHtml = renderToStaticMarkup(
      <ErrorSummary errors={[{ fieldId: 'title', message: 'Title is required.' }]} />,
    );
    expect(errorHtml).toContain('role="alert"');
    expect(errorHtml).toContain('tabindex="-1"');
    expect(errorHtml).toContain('href="#title"');
  });
});
