import { expect, it } from "vitest";
import { calculateTax } from "../calculateTax";

it.each([
	[10_000, 1_050],
	[35_000, 5_033],
	[100_000, 22_877.5],
	[220_000, 64_877.5],
])("calculates the correct tax for an income of $%d", (income, expected) => {
	expect(calculateTax(income)).toBe(expected);
});
