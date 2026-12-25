import { test, vi } from "vitest";

// YOUR TURN, TEST 2: does the back link change with where the visitor came from?
//
// Component: BackToWork, in components/work/BackToWork.tsx (the link in the
// top-left corner of every case study).
// In plain words: if the address ends in ?from=explore, the link says
// "Return to explore" and goes to the explore page. Otherwise it says
// "Return to journey".
//
// The component asks Next.js for the address, but Next.js isn't running in a
// test. So this part is done for you: a "mock", a stand-in that gives the
// component whatever address we choose.
const address = { search: "" };
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(address.search),
}));

// Hints:
// - Arrange: set the address first (address.search = "from=explore";), then render
//   <BackToWork slug="buzz" />.
// - Assert: find the link by its role and name, then check its href. Read
//   BackLink in the component to work out what the href should be.
// - Once it passes, try a second test for a visitor who did not come from
//   explore. Set address.search = "" at the start of that one.
test.todo("says 'Return to explore' when the visitor came from the explore page");
