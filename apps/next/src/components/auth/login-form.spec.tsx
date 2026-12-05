import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const signInWithPassword = vi.fn();
let search = "";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(search) }));
vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({ auth: { signInWithPassword } }) }));

import { LoginForm } from "./login-form";

beforeEach(() => {
  signInWithPassword.mockReset();
  search = "";
});

async function submit(email: string, password: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/email/i), email);
  await user.type(screen.getByLabelText(/^password/i), password);
  await user.click(screen.getByRole("button", { name: /sign in/i }));
}

describe("LoginForm", () => {
  it("warns when Supabase is not configured", () => {
    render(<LoginForm configured={false} />);
    expect(screen.getByText("Supabase is not configured")).toBeInTheDocument();
  });

  it("shows validation errors and does not call Supabase for bad input", async () => {
    render(<LoginForm configured />);
    await submit("not-an-email", "x");
    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it("maps invalid credentials to a friendly message", async () => {
    signInWithPassword.mockResolvedValue({ data: {}, error: { message: "Invalid login credentials" } });
    render(<LoginForm configured />);
    await submit("a@b.co", "wrong-pass1");
    expect(await screen.findByText("Email or password is incorrect.")).toBeInTheDocument();
  });

  it("asks to confirm email when no session is returned", async () => {
    signInWithPassword.mockResolvedValue({ data: { session: null }, error: null });
    render(<LoginForm configured />);
    await submit("a@b.co", "right-pass1");
    await waitFor(() => expect(screen.getByText(/Confirm your email before signing in/)).toBeInTheDocument());
  });

  it("shows the expired-link error from the query string", () => {
    search = "error=link";
    render(<LoginForm configured />);
    expect(screen.getByText(/invalid or already used/)).toBeInTheDocument();
  });
});
