// Determines showcase leaderboard ranking

export type Run = {
	team: string;
	mission: string;
	score: number;
};

export type RankedTeam = {
	rank: number;
	team: string;
	score: number;
};

export type Board = {
	mission: string;
	teams: RankedTeam[];
};

export function normalize(name: string): string {
	return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

function tidy(name: string): string {
	return name.trim().replace(/\s+/g, ' ');
}

export function buildBoards(runs: Run[], missionOrder: string[]): Board[] {
	// Keep best score
	type Best = { mission: string; team: string; score: number };
	const bestByTeam = new Map<string, Best>();

	for (const run of runs) {
		const key = normalize(run.mission) + '|' + normalize(run.team);
		const current = bestByTeam.get(key);
		if (!current) {
			bestByTeam.set(key, { mission: tidy(run.mission), team: tidy(run.team), score: run.score });
		} else if (run.score > current.score) {
			current.score = run.score;
		}
	}

	// Group by mission
	const teamsByMission = new Map<string, Best[]>();
	for (const best of bestByTeam.values()) {
		const key = normalize(best.mission);
		if (!teamsByMission.has(key)) teamsByMission.set(key, []);
		teamsByMission.get(key)!.push(best);
	}

	const boards: Board[] = [];
	const used = new Set<string>();

	for (const mission of missionOrder) {
		const key = normalize(mission);
		used.add(key);
		boards.push({ mission, teams: rankTeams(teamsByMission.get(key) ?? []) });
	}

	const extraMissions = [...teamsByMission.keys()].filter((key) => !used.has(key)).sort();
	for (const key of extraMissions) {
		const teams = teamsByMission.get(key)!;
		console.warn(
			`[leaderboard] Mission "${teams[0].mission}" is in the sheet but not in MISSIONS in config.ts.`
		);
		boards.push({ mission: teams[0].mission, teams: rankTeams(teams) });
	}

	return boards;
}

// Sorts teams by score
function rankTeams(teams: { team: string; score: number }[]): RankedTeam[] {
	const sorted = [...teams].sort(
		(a, b) => b.score - a.score || a.team.localeCompare(b.team)
	);

	return sorted.map((t, i) => {
		const rank = sorted.findIndex((other) => other.score === t.score) + 1;
		return { rank, team: t.team, score: t.score };
	});
}