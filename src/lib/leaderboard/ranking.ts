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
	// Collect score from each run for each team
	type TeamRuns = { mission: string; team: string; scores: number[] };
	const runsByTeam = new Map<string, TeamRuns>();

	for (const run of runs) {
		const key = normalize(run.mission) + '|' + normalize(run.team);
		const current = runsByTeam.get(key);
		if (!current) {
			runsByTeam.set(key, { mission: tidy(run.mission), team: tidy(run.team), scores: [run.score] });
		} else {
			current.scores.push(run.score);
		}
	}

	// Average top two runs for team score
	type Best = { mission: string; team: string; score: number };
	const scoredTeams: Best[] = [...runsByTeam.values()].map((t) => ({
		mission: t.mission,
		team: t.team,
		score: averageOfTopTwo(t.scores)
	}));

	// Group by mission
	const teamsByMission = new Map<string, Best[]>();
	for (const best of scoredTeams) {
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

// Average of the two highest scores
export function averageOfTopTwo(scores: number[]): number {
	const topTwo = [...scores].sort((a, b) => b - a).slice(0, 2);
	return topTwo.reduce((sum, s) => sum + s, 0) / topTwo.length;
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