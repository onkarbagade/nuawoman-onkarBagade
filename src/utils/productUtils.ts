export interface ProductVariant {
  color: string;
  colorName: string;
  size: string;
  stock: number; // 0 = sold out, 1-3 = low stock, >3 = available
}

export interface EnhancedProduct {
  id: number;
  title: string;
  price: number; // Sale price if discounted
  originalPrice: number | null; // Null if no discount
  description: string;
  category: string;
  image: string;
  images: string[]; // Thumbnails (including main image)
  rating: {
    rate: number;
    count: number;
  };
  brand: string;
  colors: { name: string; hex: string }[];
  sizes: string[];
  variants: ProductVariant[];
}

const BRANDS = [
  'Aether Atelier',
  'Nordic Studio',
  'Urban Theory',
  'Monochrome Co.',
  'Terra & Tide',
  'Solstice Goods',
  'Form & Function',
];

const COLORS = [
  { name: 'Obsidian', hex: '#18181b' },
  { name: 'Sage', hex: '#65a30d' },
  { name: 'Ochre', hex: '#d97706' },
  { name: 'Clay', hex: '#c2410c' },
  { name: 'Denim', hex: '#1d4ed8' },
  { name: 'Oat', hex: '#e4e4e7' },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

/**
 * Deterministically generates variants and brand for a product based on its ID.
 * This guarantees consistency across page navigation and refreshes.
 */
export function enhanceProduct(apiProduct: any): EnhancedProduct {
  const id = apiProduct.id;

  // Determine Brand
  const brand = BRANDS[id % BRANDS.length];

  // Determine pricing - 40% of items are on sale
  const hasDiscount = id % 3 === 0;
  const price = apiProduct.price;
  const originalPrice = hasDiscount ? Math.round(price * 1.35 * 100) / 100 : null;

  // Colors available for this product (subset of COLORS)
  // Each product gets 2 to 4 colors
  const colorCount = 2 + (id % 3);
  const productColors: { name: string; hex: string }[] = [];
  for (let i = 0; i < colorCount; i++) {
    const colorIndex = (id + i) % COLORS.length;
    productColors.push(COLORS[colorIndex]);
  }

  // Sizes available for this product
  // All sizes or a subset
  const productSizes = SIZES;

  // Create variants combination and assign deterministic stock
  const variants: ProductVariant[] = [];
  productColors.forEach((color) => {
    productSizes.forEach((size) => {
      // Deterministic stock count between 0 and 8
      // Seeded using id, color name length, and size character codes
      const seed = id + color.name.length + size.charCodeAt(0);
      let stock = seed % 9; // 0 to 8

      // Ensure some variants are sold out / low stock for testing
      if (seed % 7 === 0) {
        stock = 0; // Sold out
      } else if (seed % 5 === 0) {
        stock = Math.max(1, seed % 4); // Low stock (1-3)
      }

      variants.push({
        color: color.hex,
        colorName: color.name,
        size,
        stock,
      });
    });
  });

  // Generate dynamic thumbnails
  // We simulate multiple product angles/variations using SVG overlays or hue rotation
  // For production, we will use the main image, and some variations
  const images = [
    apiProduct.image,
    `${apiProduct.image}?angle=2`,
    `${apiProduct.image}?angle=3`,
  ];

  return {
    ...apiProduct,
    brand,
    price,
    originalPrice,
    colors: productColors,
    sizes: productSizes,
    variants,
    images,
  };
}

/**
 * Mimics an async API call to add to cart with a simulated loading state and 15% random failure rate.
 */
export function mockAddToCartAsync(
  productId: number,
  variant: { colorName: string; size: string }
): Promise<{ success: boolean; message: string }> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const isFailure = Math.random() < 0.15; // 15% failure rate
      if (isFailure) {
        reject(new Error('Network error. Failed to add item to cart. Please try again.'));
      } else {
        resolve({
          success: true,
          message: `Successfully added variant ${variant.colorName} / ${variant.size} of product #${productId} to cart.`,
        });
      }
    }, 800); // 800ms delay
  });
}
