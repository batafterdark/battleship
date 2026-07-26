import { createComputerAI, resolveModeSelection } from "./computerAI.js";

describe("computer AI", () => {
    test("a hit queues neighboring cells for follow-up attacks", () => {
        const ai = createComputerAI({ random: () => 0 });

        ai.recordResult([3, 3], "hit");

        expect(ai.getNextTarget()).toEqual([3, 2]);
        expect(ai.getNextTarget()).toEqual([3, 4]);
    });

    test("queued targets are tried before random cells", () => {
        const ai = createComputerAI({ random: () => 0 });

        ai.recordResult([5, 5], "hit");

        expect(ai.getNextTarget()).toEqual([5, 4]);
        expect(ai.getNextTarget()).toEqual([5, 6]);
    });

    test("mode selection normalizes input values", () => {
        expect(resolveModeSelection("computer")).toBe(true);
        expect(resolveModeSelection("PLAYER")).toBe(false);
        expect(resolveModeSelection("")).toBe(false);
    });
});
