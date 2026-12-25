import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import MistDemo from "@/components/work/custom/buzz/MistDemo";

// EXAMPLE TEST: the lamp demo on the Buzz page (/work/buzz).
// It checks what a visitor sees, not how the component stores its state.
test("clicking 'Argument' changes the lamp's mood from calm to very intense", async () => {
  // 1. ARRANGE: put the component on a pretend page and check where it starts.
  const user = userEvent.setup();
  render(<MistDemo />);
  expect(screen.getByText("Calm")).toBeInTheDocument();

  // 2. ACT: do what a visitor would do. Clicks take a moment, so we await them.
  await user.click(screen.getByText("Argument"));

  // 3. ASSERT: check that the page now shows the right thing.
  expect(screen.getByText("Very intense")).toBeInTheDocument();
  // getBy... throws an error when nothing matches, so use queryBy... to check
  // that something is NOT there.
  expect(screen.queryByText("Calm")).not.toBeInTheDocument();
});
