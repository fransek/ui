import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { expect } from "storybook/test";
import { ThemeSample } from "./scoped-theme";

/**
 * The theme can be set on any element, not just the root. Add the `dark` class
 * or `data-theme="dark"` to a section to render it in dark mode inside a light
 * page, and `light` / `data-theme="light"` to switch a section back to light
 * inside a dark page.
 *
 * Give the scoped element `bg-background text-foreground` so its own surface and
 * text follow the new theme. Popups (menus, selects, dialogs) are portaled to
 * `body`, so they follow the root theme rather than the section that opened them.
 */
const meta = {
  title: "Theme/Scoped Theme",
  parameters: {
    layout: "centered",
  },
  render: () => (
    <div className="flex flex-wrap gap-4">
      <ThemeSample title="Page theme" />
      <ThemeSample title={`class="dark"`} themeProps={{ className: "dark" }} />
      <ThemeSample
        title={`data-theme="dark"`}
        themeProps={{ "data-theme": "dark" }}
      />
    </div>
  ),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const backgroundOf = (canvas: HTMLElement, section: string, name: string) => {
  const region = canvas.querySelector(`section[aria-label='${section}']`)!;
  const button = [...region.querySelectorAll("button")].find(
    (el) => el.textContent === name,
  )!;
  return getComputedStyle(button).backgroundColor;
};

/** Dark sections inside a light page. */
export const DarkInLight: Story = {
  globals: { theme: "light" },
  play: async ({ canvasElement }) => {
    const light = backgroundOf(canvasElement, "Page theme", "primary");
    const darkClass = backgroundOf(canvasElement, 'class="dark"', "primary");
    const darkAttr = backgroundOf(
      canvasElement,
      'data-theme="dark"',
      "primary",
    );
    await expect(darkClass).not.toBe(light);
    await expect(darkAttr).toBe(darkClass);
  },
};

/** Light sections inside a dark page. */
export const LightInDark: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-wrap gap-4">
      <ThemeSample title="Page theme" />
      <ThemeSample
        title={`class="light"`}
        themeProps={{ className: "light" }}
      />
      <ThemeSample
        title={`data-theme="light"`}
        themeProps={{ "data-theme": "light" }}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const dark = backgroundOf(canvasElement, "Page theme", "primary");
    const lightClass = backgroundOf(canvasElement, 'class="light"', "primary");
    const lightAttr = backgroundOf(
      canvasElement,
      'data-theme="light"',
      "primary",
    );
    await expect(lightClass).not.toBe(dark);
    await expect(lightAttr).toBe(lightClass);
  },
};
