/**
 * Z-Index Scale
 *
 * Centralised z-index constants. Never use arbitrary numbers in components.
 * Always import from here and reference by name.
 *
 * Layer order (low → high):
 *   background → base → card → sticky → dropdown → modal → nav → toast → grain
 */
export const Z = {
  /** Behind everything — decorative backgrounds, mesh gradients */
  background: 0,

  /** Normal document flow elements */
  base: 1,

  /** Elevated cards, floating elements */
  card: 10,

  /** Sticky elements that scroll with the page (table headers, etc.) */
  sticky: 20,

  /** Dropdowns, popover menus, select options */
  dropdown: 30,

  /** Modals, dialogs, confirmation overlays */
  modal: 40,

  /** Top navigation bar — always above content */
  nav: 50,

  /** Toast notifications — above nav */
  toast: 60,

  /**
   * Film grain / noise overlay.
   * pointer-events: none, fixed, inset-0.
   * Always the highest layer.
   */
  grain: 70,
} as const;

export type ZLayer = keyof typeof Z;
