import { test } from "vitest";

// YOUR TURN, TEST 1: does a project card show the right title and link?
//
// Component: WorkIndex, in components/WorkIndex.tsx (the project list on /v4).
// In plain words: when the list is on the page, there is a card for Buzz, and
// clicking it would take you to /work/buzz.
//
// Hints:
// - Copy the imports you need from MistDemo.test.tsx. There is no click here,
//   so you only need Arrange and Assert.
// - Each whole card is one link. Find it by its role and part of its name:
//   screen.getByRole("link", { name: /some text/i })
// - Check where a link goes with: .toHaveAttribute("href", "...")
//
// When you start, change test.todo("...") to test("...", () => { ... }).
test.todo("shows a card for Buzz that links to its case study");
