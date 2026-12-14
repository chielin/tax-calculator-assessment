import { useState } from "react";

interface TaxResult {
	income: number;
	tax: number;
}

const formatNZD = (amount: number) =>
	amount.toLocaleString("en-NZ", { style: "currency", currency: "NZD" });

function App() {
	const [income, setIncome] = useState("");
	const [result, setResult] = useState<TaxResult | null>(null);
	const [error, setError] = useState("");

	async function calculate() {
		setError("");
		setResult(null);

		try {
			const response = await fetch("/api/tax", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ income: Number(income.replace(/[$,\s]/g, "")) }), // Strip $, commas, spaces
			});
			const data = await response.json();

			if (response.ok) {
				setResult(data);
			} else {
				setError(data.error);
			}
		} catch {
			// Only if the request completely fails (e.g. the backend is down)
			setError("Something went wrong. Please try again in a moment.");
		}
	}

	return (
		<main>
			<h1>
				<label htmlFor="income">
					Let's calculate your tax.
					<br />
					What's your annual income?
				</label>
			</h1>

			<form
				onSubmit={(event) => {
					event.preventDefault(); // Stop the browser reloading on submit
					calculate();
				}}
			>
				<input
					id="income"
					inputMode="decimal"
					autoComplete="off"
					value={income}
					onChange={(event) => setIncome(event.target.value)}
					placeholder="e.g. 85,000"
				/>
				<button type="submit" aria-label="Calculate" disabled={!income.trim()}>
					→
				</button>
			</form>

			{error && (
				<p className="error" role="alert">
					{error}
				</p>
			)}

			{/* Always rendered so screen readers announce the result when it appears */}
			<div aria-live="polite">
				{result && (
					<p className="result">
						On {formatNZD(result.income)} you'll pay
						<strong>{formatNZD(result.tax)}</strong>
						in income tax
					</p>
				)}
			</div>
		</main>
	);
}

export default App;
