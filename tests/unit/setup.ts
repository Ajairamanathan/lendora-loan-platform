import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// Provide safe URL.createObjectURL mock for jsdom
if (typeof URL.createObjectURL === "undefined") {
  URL.createObjectURL = vi.fn(() => "blob:mock-preview-url");
}
if (typeof URL.revokeObjectURL === "undefined") {
  URL.revokeObjectURL = vi.fn();
}
