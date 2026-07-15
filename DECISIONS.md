# Architectural Decisions & Spec Gap Resolutions

## 1. Resolution of Spec Gaps (The Three Open Questions)

1. **Mock Stock and Variants Generation**:
   Since the Fake Store API does not provide variants (sizes, colors) or stock levels, we engineered a deterministic utility `enhanceProduct` in `src/utils/productUtils.ts`. Instead of randomizing on each render (which breaks page reloads and deep links), we hash the product ID and size character codes to assign stock quantities (0 for sold out, 1-3 for low stock, and >3 for in stock) and assign 2 to 4 color swatches. This ensures a consistent, testable state.
   
2. **Brand & Pricing Treatment**:
   Fake Store API returns a single price and no brand. We treat the API price as the **sale price** and calculate a higher **original price** crossed out if the product ID is even or matches sale criteria. We map product IDs deterministically to a premium brand list (e.g., "Nordic Studio") to match real e-commerce layouts.
   
3. **Quick Add to Cart Resolution**:
   On the Product Listing Page, where color and size swatches are not visible on the card, clicking "Quick Add" automatically selects the first available variant that has stock. If all variants for a product are sold out, the Quick Add button is disabled.

---

## 2. Architectural Decisions & Alternatives

**Architectural Decision: React Context API vs. Redux Toolkit/Zustand**
* **The Options**: We could use the built-in React Context API or install an external state library like Zustand.
* **The Choice**: We selected the **Context API**. For a mini e-commerce application, the state footprint is small (cart array + drawer open status). Context API meets the requirements without adding third-party library overhead, maintaining standard React 18 paradigms. We avoided re-render issues by keeping the context highly localized to cart management.
* **Alternative Route**: If the app grew to support complex coupon applications, checkout wizards, or multi-step account management, we would transition to Zustand to separate state from the React component tree and gain selectors for rendering optimization.

---

## 3. Future Improvements (What to do with more time)

1. **Lazy Loading & Image Optimization**:
   We would implement next-generation image loading techniques (responsive srcset, WebP formats, and loading blur-ups) to elevate the page performance scores on Lighthouse.
2. **Cart Animations**:
   We would use a library like Framer Motion to make the drawer slide-out animation and the badge pop animation feel smoother and more premium.
3. **Variant Image Swapping**:
   We would link specific color swatches to corresponding colored product images so that selecting "Obsidian Black" actually changes the main product image to show a black jacket, rather than reloading the same generic thumbnail.
