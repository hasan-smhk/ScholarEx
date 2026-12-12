import { createElement, type ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import CoursesPage from './CoursesPage';

jest.mock('react-router-dom', () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => (
    require('react').createElement('a', { href: to }, children)
  ),
}));

describe('CoursesPage', () => {
  it('searches course topics and provides a clear action when there are no matches', () => {
    render(createElement(CoursesPage));
    const search = screen.getByRole('searchbox', { name: 'Search courses' });

    fireEvent.change(search, { target: { value: 'Power Query' } });
    expect(screen.getByRole('heading', { name: 'Advanced Excel: Analysis, Automation, and Reporting' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Career Counseling: Explore and Plan Your Path' })).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'not a course topic' } });
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(5);
  });

  it('sorts courses by module count', () => {
    render(createElement(CoursesPage));
    fireEvent.change(screen.getByRole('combobox', { name: 'Sort courses' }), { target: { value: 'modules' } });

    expect(screen.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent(
      'Advanced Excel: Analysis, Automation, and Reporting'
    );
  });
});
