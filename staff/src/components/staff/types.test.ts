import { defaultStaffAreas, staffAreas } from "@jebel/shared";
import { describe, expect, it } from "vitest";
import { choosableAreas, defaultAreas } from "./types";

// The access screens (client components) keep their own copy of these two lists so the browser does not download the whole
// shared package; this test keeps the copies identical to the definition.
describe("the access screens use the shared lists of areas", () => {
  it("offer exactly the areas an admin can switch on or off, in the same order", () => {
    expect(choosableAreas).toEqual([...staffAreas]);
  });

  it("start a new person with the default areas of the API", () => {
    expect(defaultAreas).toEqual([...defaultStaffAreas]);
  });
});
