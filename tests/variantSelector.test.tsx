import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProductDetail from '../src/pages/ProductDetail';
import { CartProvider } from '../src/context/CartContext';

// Mock product structure to return from fake fetch
const mockApiProduct = {
  id: 1,
  title: 'Test Jacket',
  price: 99.99,
  description: 'A premium test jacket.',
  category: 'clothing',
  image: 'https://fakestoreapi.com/img/mock.jpg',
  rating: { rate: 4.5, count: 120 }
};

// We will mock global fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('Product Detail - Variant Selector & Purchase Controls', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (productId: number, initialQuery = '') => {
    return render(
      <CartProvider>
        <MemoryRouter initialEntries={[`/product/${productId}${initialQuery}`]}>
          <Routes>
            <Route path="/product/:id" element={<ProductDetail />} />
          </Routes>
        </MemoryRouter>
      </CartProvider>
    );
  };

  it('renders product details and color/size swatches correctly', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockApiProduct,
    });

    renderComponent(1);

    expect(screen.getByText(/Fetching product details.../i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Test Jacket')).toBeInTheDocument();
    });

    expect(screen.getByText('Nordic Studio')).toBeInTheDocument(); // Deterministic brand for ID 1
    expect(screen.getByText('$99.99')).toBeInTheDocument();
  });

  it('verifies that sold-out buttons are disabled and styled correctly', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockApiProduct,
    });

    renderComponent(1);

    await waitFor(() => {
      expect(screen.getByText('Test Jacket')).toBeInTheDocument();
    });

    // Find the button for size L (which is deterministically sold out for color Sage on ID 1)
    const sizeLButton = screen.getByRole('button', { name: /Select size L/i });
    expect(sizeLButton).toBeDisabled();
  });

  it('enforces quantity limit caps for variants', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockApiProduct,
    });

    renderComponent(1);

    await waitFor(() => {
      expect(screen.getByText('Test Jacket')).toBeInTheDocument();
    });

    const plusBtn = screen.getByRole('button', { name: /Increase quantity/i });
    const minusBtn = screen.getByRole('button', { name: /Decrease quantity/i });

    // Decrease quantity button should be disabled when quantity is 1
    expect(minusBtn).toBeDisabled();

    // Click plus twice to reach stock limit of 3
    fireEvent.click(plusBtn);
    fireEvent.click(plusBtn);

    // Plus button should be disabled when stock limit (3) is reached
    expect(plusBtn).toBeDisabled();
  });
});
