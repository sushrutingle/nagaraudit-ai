import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import WorkOrderReview from '../src/pages/WorkOrderReview';

describe('WorkOrderReview', () => {
  it('renders without crashing', () => {
    render(React.createElement(WorkOrderReview));
    expect(screen.getByText('Repair Verification Review')).toBeInTheDocument();
  });
});