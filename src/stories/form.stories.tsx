import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { expect, screen, waitFor } from "storybook/test";
import { ToastProvider } from "../components/toast";
import { SignUpForm } from "./form";

/**
 * A sign-up form that wires the field components to
 * [`@fransek/form`](https://github.com/fransek/form) for state and validation.
 * Each component sits inside a headless `Field` and receives its `value`,
 * `errorMessage` and `isValidating` from the render prop.
 */
const meta: Meta<typeof SignUpForm> = {
  title: "Examples/Form",
  component: SignUpForm,
  render: () => (
    <ToastProvider>
      <SignUpForm />
    </ToastProvider>
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Form: Story = {
  play: async ({ canvas, userEvent, step }) => {
    await step("Submitting an empty form shows every error", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Create account" }),
      );

      await expect(
        await canvas.findByText("Please enter your name."),
      ).toBeVisible();
      await expect(canvas.getByText("Please enter your email.")).toBeVisible();
      await expect(canvas.getByText("Please select a role.")).toBeVisible();
      await expect(canvas.getByText("Please choose a plan.")).toBeVisible();
      await expect(
        canvas.getByText("You must accept the terms to continue."),
      ).toBeVisible();
      await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveFocus();
    });

    await step("Fixing a field clears its error", async () => {
      await userEvent.type(
        canvas.getByRole("textbox", { name: "Name" }),
        "Ada",
      );
      await expect(
        canvas.queryByText("Please enter your name."),
      ).not.toBeInTheDocument();
    });

    await step("Async validation runs on blur", async () => {
      const email = canvas.getByRole("textbox", { name: "Email" });
      await userEvent.type(email, "taken@example.com");
      await userEvent.tab();
      await waitFor(
        () =>
          expect(
            canvas.getByText("This email is already registered."),
          ).toBeVisible(),
        { timeout: 3000 },
      );
    });

    await step("A valid form submits", async () => {
      const email = canvas.getByRole("textbox", { name: "Email" });
      await userEvent.clear(email);
      await userEvent.type(email, "ada@example.com");
      await userEvent.type(canvas.getByLabelText("Password"), "correcthorse");
      await userEvent.click(canvas.getByRole("combobox", { name: "Role" }));
      await userEvent.click(
        await screen.findByRole("option", { name: "Developer" }),
      );
      await userEvent.click(canvas.getByRole("radio", { name: "Pro" }));
      await userEvent.click(
        canvas.getByRole("checkbox", {
          name: "I accept the terms and conditions",
        }),
      );
      await userEvent.click(
        canvas.getByRole("button", { name: "Create account" }),
      );

      await waitFor(
        () =>
          expect(canvas.getByRole("textbox", { name: "Name" })).toHaveValue(""),
        { timeout: 3000 },
      );
      await expect(await screen.findByText("Account created")).toBeVisible();
    });
  },
};
