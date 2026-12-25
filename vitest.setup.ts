// Runs before every test file.
import "@testing-library/jest-dom/vitest"; // adds checks such as toBeInTheDocument()
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// The scroll-in animations (Reveal) use IntersectionObserver, which the pretend
// browser doesn't have. This stand-in does nothing, so they can still render.
vi.stubGlobal(
  "IntersectionObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

// empty the pretend page after each test, so tests can't affect each other
afterEach(cleanup);
