import { describe, expect, it } from "vitest";
import { moveWithin } from "./reorder";

const item = (id: string, topic = "a") => ({ id, topic });
const ids = (items: { id: string }[]) => items.map((entry) => entry.id);

describe("moveWithin", () => {
  it("moves an item one place in a plain list and saves the whole new order", () => {
    const list = [item("1"), item("2"), item("3")];
    const moved = moveWithin(list, "3", -1);
    expect(ids(moved!.next)).toEqual(["1", "3", "2"]);
    expect(moved!.ids).toEqual(["1", "3", "2"]);
    expect(ids(list)).toEqual(["1", "2", "3"]); // the original is not changed
  });

  it("does nothing at either end, or for an item that is not there", () => {
    const list = [item("1"), item("2")];
    expect(moveWithin(list, "1", -1)).toBeNull();
    expect(moveWithin(list, "2", 1)).toBeNull();
    expect(moveWithin(list, "9", 1)).toBeNull();
  });

  it("moves an item only among its own group, saves only that group's order, and leaves the other groups where they are", () => {
    const list = [item("a1", "a"), item("b1", "b"), item("a2", "a"), item("b2", "b"), item("a3", "a")];
    const up = moveWithin(list, "a3", -1, (entry) => entry.topic);
    expect(up!.ids).toEqual(["a1", "a3", "a2"]);
    expect(ids(up!.next)).toEqual(["a1", "b1", "a3", "b2", "a2"]); // the b items did not move

    const down = moveWithin(list, "b1", 1, (entry) => entry.topic);
    expect(down!.ids).toEqual(["b2", "b1"]);
    expect(ids(down!.next)).toEqual(["a1", "b2", "a2", "b1", "a3"]);
  });

  it("stops at the end of the group even when other groups come next in the list", () => {
    const list = [item("a1", "a"), item("a2", "a"), item("b1", "b")];
    expect(moveWithin(list, "a2", 1, (entry) => entry.topic)).toBeNull();
    expect(moveWithin(list, "b1", -1, (entry) => entry.topic)).toBeNull();
  });
});
