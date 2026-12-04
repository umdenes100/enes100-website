// Reads from showcase scoring sheet

import { SHEET_ID, TAB_NAME, COLUMNS, MAX_SCORE } from './config';
import type { Run } from './ranking';
import { normalize } from './ranking';

// Sheet web address
export function feedUrl(): string {

	const params = new URLSearchParams({
		tqx: 'out:json',
		headers: '1',
		sheet: TAB_NAME
	});
	return `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?${params}`;
}

// Downloads sheet and returns graded runs
export async function fetchRuns(): Promise<Run[]> {
	let text: string;
	try {
		const response = await fetch(feedUrl(), { cache: 'no-store' });
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		text = await response.text();
	} catch (err) {
		// A private sheet makes Google redirect to a sign-in page.
		throw new Error(
			`Could not download the sheet (${err}). Check SHEET_ID in config.ts and that the ` +
				`sheet is shared as "Anyone with the link → Viewer".`
		);
	}
	return parseFeed(text);
}

type Cell = { v?: unknown; f?: string } | null;
type Feed = {
	status: string;
	errors?: { message?: string; detailed_message?: string }[];
	table?: { cols: { label?: string }[]; rows: { c: Cell[] }[] };
};

// Turns feed text into runs.
export function parseFeed(text: string): Run[] {
	const start = text.indexOf('{');
	const end = text.lastIndexOf('}');
	if (start === -1 || end === -1) {
		throw new Error('The sheet feed was not in the expected format.');
	}
	const feed: Feed = JSON.parse(text.slice(start, end + 1));

	if (feed.status === 'error' || !feed.table) {
		const reason = feed.errors?.map((e) => e.detailed_message || e.message).join('; ');
		throw new Error(`Google returned an error: ${reason}. Check TAB_NAME in config.ts.`);
	}

	// Find each column by its header text.
	const labels = feed.table.cols.map((col) => normalize(col.label ?? ''));
	const findColumn = (header: string) => {
		const index = labels.indexOf(normalize(header));
		if (index === -1) {
			throw new Error(
				`No column named "${header}". Columns found: ${feed.table!.cols
					.map((c) => `"${c.label}"`)
					.join(', ')}. Update COLUMNS in config.ts to match.`
			);
		}
		return index;
	};
	const teamCol = findColumn(COLUMNS.team);
	const missionCol = findColumn(COLUMNS.mission);
	const scoreCol = findColumn(COLUMNS.score);

	// Read each row; skip blank or invalid ones.
	const runs: Run[] = [];
	let skipped = 0;
	for (const row of feed.table.rows) {
		const team = cellText(row.c[teamCol]);
		const mission = cellText(row.c[missionCol]);
		const score = parseFloat(cellText(row.c[scoreCol]));

		if (team && mission && Number.isFinite(score) && score >= 0 && score <= MAX_SCORE) {
			runs.push({ team, mission, score });
		} else if (team || mission || cellText(row.c[scoreCol])) {
			skipped++; // a partly filled or out-of-range row
		}
	}
	if (skipped > 0) {
		console.warn(`[leaderboard] Skipped ${skipped} row(s) with a missing or invalid value.`);
	}
	return runs;
}

function cellText(cell: Cell | undefined): string {
	if (!cell) return '';
	if (cell.v !== null && cell.v !== undefined) return String(cell.v).trim();
	return (cell.f ?? '').trim();
}