# AuraStore - Mini E-Commerce Web App

AuraStore is a highly polished, responsive, and performant mini e-commerce web application built using **React 18**, **TypeScript**, **Vite**, and **Sass (SCSS) Modules**. It integrates with the Fake Store API and enhances product records with brands, discounts, custom variants, and stock tracking.

## 🚀 Features

- **Product Listing Page**: Displays all items in a responsive grid, with quick add capabilities, and filtering categories.
- **Product Detail Page**: Displays detailed descriptions, ratings, price reductions, colour/size selectors, and deep-linkable URLs.
- **Cart System**: A sliding drawer displaying selected items, subtotal, and quantity editing, synced with `localStorage`.
- **Responsive Layout**: Fluid experience optimized for mobile, tablet, and desktop screens.
- **Unit Testing**: Suite testing variant selection, quantity limits, and sold-out states using **Vitest** and **Testing Library**.

---

## 🛠️ Tech Stack

- **Framework**: React 18+ (Hooks)
- **Language**: TypeScript
- **Styling**: Sass / SCSS Modules (no CSS-in-JS, no Tailwind)
- **Build Tool**: Vite
- **Routing**: React Router DOM (v7)
- **State Management**: React Context API
- **Testing**: Vitest & Happy Dom

---

## 💻 Getting Started

### Prerequisites

Ensure you have **Node 18+** installed.

### Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone <repo-url>
   cd my-Project
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

4. **Run the unit tests**:
   ```bash
   npm run test
   ```

5. **Build for production**:
   ```bash
   npm run build
   ```

---

## 📐 Design Decisions & Trade-Offs

Refer to [DECISIONS.md](DECISIONS.md) in the project root for in-depth insights into:
- The resolution of Fake Store API data gaps.
- The choice of React Context over heavy state libraries like Redux or Zustand.
- Potential performance and usability enhancements for production.
