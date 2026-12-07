import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReminderForm } from "./reminders";

vi.mock("@/components/providers", () => ({ useLocale: () => ({ locale: "bn" }) }));

const item = { id: "r", title: "আয়রন ট্যাবলেট", reminder_type: "custom", schedule_config: { frequency: "daily" as const, time: "08:30", timezone: "Asia/Dhaka" as const }, enabled: true, on_todays_list: true, delivery_note: "" };

describe("own reminder", () => {
  it("edits with the saved label and time, and says the app never suggests what to take", () => {
    const { container } = render(<ReminderForm editing={item} onSaved={async () => {}} />);
    expect((screen.getByDisplayValue("আয়রন ট্যাবলেট") as HTMLInputElement).value).toBe("আয়রন ট্যাবলেট");
    expect(screen.getByDisplayValue("08:30")).toBeTruthy();
    expect(container.textContent).toContain("কখনো বলে না");
  });
});
