import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { expect, screen } from "storybook/test";
import { Button } from "../button";
import { DatePicker } from "../date-picker";
import { Dialog } from "./dialog";

const meta = {
  title: "Components/Dialog",
  render: (args) => (
    <Dialog {...args} trigger={<Button variant="outline">Open Dialog</Button>}>
      <Dialog.Title className="mb-2">Are you sure?</Dialog.Title>
      <Dialog.Description>This action cannot be undone.</Dialog.Description>
      <div className="flex justify-end gap-4">
        <Dialog.Close render={<Button variant="secondary">Cancel</Button>} />
        <Dialog.Close render={<Button variant="primary">OK</Button>} />
      </div>
    </Dialog>
  ),
  component: Dialog,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open Dialog" }));
    await expect(await screen.findByText("Are you sure?")).toBeInTheDocument();
  },
};

export const DisablePointerDismissal: Story = {
  args: {
    disablePointerDismissal: true,
  },
};

export const DetachedTrigger: Story = {
  render: (args) => {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Open detached
        </Button>
        <Dialog {...args} open={open} onOpenChange={setOpen}>
          <Dialog.Title>Detached dialog</Dialog.Title>
        </Dialog>
      </>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(1);
    await userEvent.click(
      canvas.getByRole("button", { name: "Open detached" }),
    );
    await expect(
      await screen.findByText("Detached dialog"),
    ).toBeInTheDocument();
  },
};

/**
 * Dialogs, drawers and popups share the `z-overlay` layer (`--z-index-overlay`,
 * 1000 by default), so they cover the page's own positioned elements, such as
 * a `z-50` sticky header or an input's adornment, without any z-index from the
 * app. Toasts sit above them on `z-toast`.
 */
export const AbovePageStacking: Story = {
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div className="h-[150vh]">
      <header className="bg-card sticky top-0 z-50 border-b p-4">
        Sticky header
      </header>
      <div className="flex flex-col items-start gap-4 p-4">
        <DatePicker label="Date" />
        <Dialog
          {...args}
          trigger={<Button variant="outline">Open Dialog</Button>}
        >
          <Dialog.Title>Covers the page</Dialog.Title>
        </Dialog>
      </div>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const header = canvas.getByText("Sticky header");
    const adornment = canvas.getByRole("button", { name: "Select date" });
    await userEvent.click(canvas.getByRole("button", { name: "Open Dialog" }));
    await screen.findByText("Covers the page");

    for (const element of [header, adornment]) {
      const { x, y, width, height } = element.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + height / 2);
      await expect(element.contains(hit)).toBe(false);
    }
  },
};
