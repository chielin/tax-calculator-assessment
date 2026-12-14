const TAX_BRACKETS = [
	{ bracketEnd: 15_600, rate: 0.105 },
	{ bracketEnd: 53_500, rate: 0.175 },
	{ bracketEnd: 78_100, rate: 0.3 },
	{ bracketEnd: 180_000, rate: 0.33 },
	{ bracketEnd: Infinity, rate: 0.39 },
];

export function calculateTax(income: number): number {
	let tax = 0;
	let bracketStart = 0;

	// The tax is calculated by adding up the parts of the income that fall inside each tax bracket
	for (const { bracketEnd, rate } of TAX_BRACKETS) {
		if (income <= bracketStart) {
			break;
		}

		const incomeCappedAtBracket = Math.min(income, bracketEnd);
		const incomeInBracket = incomeCappedAtBracket - bracketStart;
		tax += incomeInBracket * rate;

		bracketStart = bracketEnd;
	}

	return Math.round(tax * 100) / 100;
}
