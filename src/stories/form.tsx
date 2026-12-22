import {
  chain,
  createFieldState,
  Field,
  FieldState,
  Form,
  FormState,
  SyncValidator,
} from "@fransek/form";
import { Eye, EyeOff } from "lucide-react";
import React from "react";
import { Button } from "../components/button";
import { Checkbox } from "../components/checkbox";
import { CheckboxGroup } from "../components/checkbox-group";
import { Fieldset } from "../components/fieldset";
import { Input } from "../components/input";
import { NumberField } from "../components/number-field";
import { Radio } from "../components/radio";
import { RadioGroup } from "../components/radio-group";
import { Select } from "../components/select";
import { Switch } from "../components/switch";
import { Textarea } from "../components/textarea";
import { useToast } from "../components/toast";
import { Toggle } from "../components/toggle";

export function SignUpForm() {
  const toast = useToast();
  const [form, setForm] = React.useState(createInitialState);
  const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);

  // Spreads `state` and `onChange` onto a `Field` for the given key.
  const field = <K extends keyof SignUpFormState>(key: K) => ({
    state: form[key],
    onChange: (state: SignUpFormState[K]) =>
      setForm((prev) => ({ ...prev, [key]: state })),
  });

  return (
    <Form
      // Only called once every field is valid. Otherwise the errors are shown
      // and the first invalid field is focused.
      onSubmit={async () => {
        await wait(1000);
        toast.add({
          type: "success",
          title: "Account created",
          description: `Welcome aboard, ${form.name.value}!`,
        });
        setForm(createInitialState());
      }}
      noValidate
      className="card m-auto flex w-full max-w-xl flex-col gap-4 p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-foreground text-xl font-semibold">
          Create your account
        </h2>
        <p className="text-muted-fg text-sm">
          Fill in the details below to get started.
        </p>
      </div>

      <Field
        {...field("name")}
        validation={{ onChange: required("Please enter your name.") }}
      >
        {({ value, handleChange, handleBlur, focusRef, errorMessage }) => (
          <Input
            label="Name"
            placeholder="Ada Lovelace"
            value={value}
            onValueChange={handleChange}
            onBlur={handleBlur}
            ref={focusRef}
            errorMessage={errorMessage}
          />
        )}
      </Field>

      <Field
        {...field("email")}
        validation={{
          onChange: chain(
            required("Please enter your email."),
            (value) =>
              !EMAIL_PATTERN.test(value) &&
              "Please enter a valid email address.",
          ),
          onBlurAsync: checkEmailAvailable,
        }}
      >
        {({
          value,
          handleChange,
          handleBlur,
          focusRef,
          errorMessage,
          isValidating,
        }) => (
          <Input
            label="Email"
            type="email"
            placeholder="ada@example.com"
            value={value}
            onValueChange={handleChange}
            onBlur={handleBlur}
            ref={focusRef}
            errorMessage={errorMessage}
            isValidating={isValidating}
            isValidatingMessage="Checking availability…"
            description={`Try ${TAKEN_EMAIL} to see async validation.`}
          />
        )}
      </Field>

      <Field
        {...field("password")}
        validation={{
          onChange: chain(
            required("Please choose a password."),
            (value) =>
              value.length < 8 && "Password must be at least 8 characters.",
          ),
        }}
      >
        {({ value, handleChange, handleBlur, focusRef, errorMessage }) => (
          <Input
            label="Password"
            placeholder="At least 8 characters"
            value={value}
            onValueChange={handleChange}
            onBlur={handleBlur}
            ref={focusRef}
            errorMessage={errorMessage}
            infoPopover="Use at least 8 characters with a mix of letters and numbers."
            type={isPasswordVisible ? "text" : "password"}
            rightAdornment={
              <Toggle
                variant="ghost"
                size="icon"
                aria-label="Show password"
                pressed={isPasswordVisible}
                onPressedChange={setIsPasswordVisible}
              >
                {({ pressed }) =>
                  pressed ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )
                }
              </Toggle>
            }
          />
        )}
      </Field>

      <Fieldset legend="Workspace">
        <Field
          {...field("role")}
          validation={{ onChange: required("Please select a role.") }}
        >
          {({ value, handleChange, handleBlur, focusRef, errorMessage }) => (
            <Select
              label="Role"
              placeholder="Select a role"
              items={roles}
              value={value}
              onValueChange={handleChange}
              triggerProps={{ ref: focusRef, onBlur: handleBlur }}
              errorMessage={errorMessage}
            />
          )}
        </Field>

        <Field
          {...field("seats")}
          validation={{
            onChange: (value) => {
              if (value == null) return "Please enter the number of seats.";
              if (value < 1) return "You need at least one seat.";
            },
          }}
        >
          {({ value, handleChange, handleBlur, focusRef, errorMessage }) => (
            <NumberField
              label="Seats"
              className="sm:w-40"
              min={1}
              max={100}
              value={value}
              onValueChange={handleChange}
              inputProps={{ ref: focusRef, onBlur: handleBlur }}
              errorMessage={errorMessage}
              description="How many team members need access?"
            />
          )}
        </Field>

        <Field
          {...field("plan")}
          validation={{ onChange: required("Please choose a plan.") }}
        >
          {({ value, handleChange, handleBlur, focusRef, errorMessage }) => (
            <RadioGroup
              label="Plan"
              value={value}
              onValueChange={handleChange}
              onBlur={handleBlur}
              errorMessage={errorMessage}
            >
              <Radio value="free" label="Free" ref={focusRef} />
              <Radio value="pro" label="Pro" />
              <Radio value="enterprise" label="Enterprise" />
            </RadioGroup>
          )}
        </Field>
      </Fieldset>

      <Field {...field("notifications")}>
        {({ value, handleChange, handleBlur }) => (
          <CheckboxGroup
            label="Email notifications"
            description="Choose which updates you want to receive."
            value={value}
            onValueChange={handleChange}
            onBlur={handleBlur}
          >
            <Checkbox label="Product updates" value="product" />
            <Checkbox label="Security alerts" value="security" />
            <Checkbox label="Weekly digest" value="digest" />
          </CheckboxGroup>
        )}
      </Field>

      <Field {...field("bio")}>
        {({ value, handleChange, handleBlur }) => (
          <Textarea
            label="Bio"
            placeholder="Tell us a little about yourself"
            rows={3}
            value={value}
            onChange={(event) => handleChange(event.target.value)}
            onBlur={handleBlur}
            description="Optional — this appears on your public profile."
          />
        )}
      </Field>

      <Field {...field("newsletter")}>
        {({ value, handleChange, handleBlur }) => (
          <Switch
            label="Subscribe to the newsletter"
            checked={value}
            onCheckedChange={handleChange}
            onBlur={handleBlur}
            description="Occasional news and tips. Unsubscribe anytime."
          />
        )}
      </Field>

      <Field
        {...field("terms")}
        validation={{
          onChange: required("You must accept the terms to continue."),
        }}
      >
        {({ value, handleChange, handleBlur, focusRef, errorMessage }) => (
          <Checkbox
            label="I accept the terms and conditions"
            checked={value}
            onCheckedChange={handleChange}
            onBlur={handleBlur}
            ref={focusRef}
            errorMessage={errorMessage}
          />
        )}
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => setForm(createInitialState())}
        >
          Reset
        </Button>
        <FormState>
          {({ isSubmitting }) => (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating account…" : "Create account"}
            </Button>
          )}
        </FormState>
      </div>
    </Form>
  );
}

interface SignUpFormState {
  name: FieldState<string>;
  email: FieldState<string>;
  password: FieldState<string>;
  role: FieldState<string | null>;
  seats: FieldState<number | null>;
  plan: FieldState<string>;
  notifications: FieldState<string[]>;
  bio: FieldState<string>;
  newsletter: FieldState<boolean>;
  terms: FieldState<boolean>;
}

function createInitialState(): SignUpFormState {
  return {
    name: createFieldState(""),
    email: createFieldState(""),
    password: createFieldState(""),
    role: createFieldState<string | null>(null),
    seats: createFieldState<number | null>(1),
    plan: createFieldState(""),
    notifications: createFieldState<string[]>([]),
    bio: createFieldState(""),
    newsletter: createFieldState(false),
    terms: createFieldState(false),
  };
}

const roles = [
  { label: "Developer", value: "developer" },
  { label: "Designer", value: "designer" },
  { label: "Product manager", value: "product" },
  { label: "Other", value: "other" },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TAKEN_EMAIL = "taken@example.com";

function required<T>(message: string): SyncValidator<T> {
  return (value) => {
    if (typeof value === "string" ? !value.trim() : !value) return message;
  };
}

async function checkEmailAvailable(value: string) {
  await wait(800);
  if (value.toLowerCase() === TAKEN_EMAIL) {
    return "This email is already registered.";
  }
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
