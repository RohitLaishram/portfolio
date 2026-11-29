import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '@/test/axe';
import { AppCard } from './AppCard';
import { ButtonLink } from './Button';
import { MetaList } from './MetaList';
import { TagList } from './Tag';
import { Timeline } from './Timeline';
import { Window } from './Window';

describe('Window', () => {
  it('shows the path and children, with decorative dots hidden', async () => {
    const { container } = render(
      <Window path="~/projects/jh-eps.md" active aria-label="Example">
        <p>Body</p>
      </Window>,
    );
    expect(screen.getByText('~/projects/jh-eps.md')).toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('AppCard', () => {
  it('is a single accessible link with a heading', async () => {
    const { container } = render(
      <AppCard
        href="/projects/jh-eps"
        eyebrow="API"
        meta="2025"
        title="JH EPS"
        summary="SOAP → REST"
        tags={['C#']}
      />,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/projects/jh-eps');
    expect(screen.getByRole('heading', { name: 'JH EPS' })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('TagList', () => {
  it('collapses overflow into a +n tag with accessible text', () => {
    render(<TagList items={['a', 'b', 'c', 'd', 'e', 'f']} max={4} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByText(/\+2/)).toBeInTheDocument();
    expect(screen.getByText(/more: e, f/)).toBeInTheDocument();
  });
});

describe('ButtonLink', () => {
  it('adds safe rel and an sr-only hint for external links', () => {
    render(
      <ButtonLink href="https://github.com/RohitLaishram" external>
        GitHub
      </ButtonLink>,
    );
    const link = screen.getByRole('link', { name: /GitHub \(opens in a new tab\)/ });
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute('target', '_blank');
  });
});

describe('MetaList & Timeline', () => {
  it('render semantic lists without axe violations', async () => {
    const { container } = render(
      <>
        <MetaList items={[{ label: 'role', value: 'Full Stack' }]} />
        <Timeline items={[{ id: 'a', period: '2024–now', title: 'Celsior', current: true }]} />
      </>,
    );
    expect(screen.getByText('role').tagName).toBe('DT');
    expect(screen.getByText('(current)')).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});
