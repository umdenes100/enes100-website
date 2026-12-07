<!-- Showcase leaderboard
Individual leaderboard setup -->

<script lang="ts">
	import type { Board } from './ranking';
	import { MAX_SCORE, VISIBLE_ROWS } from './config';

	export let board: Board;
</script>

<section class="board" aria-label="{board.mission} leaderboard">
	<h2>{board.mission}</h2>

	{#if board.teams.length === 0}
		<p class="empty">No runs yet</p>
	{:else}
		<!-- The scroll box height set from VISIBLE_ROWS. -->
		<div class="scroll" style="--visible-rows: {VISIBLE_ROWS}">
			<table>
				<thead>
					<tr>
						<th scope="col" class="rank">Rank</th>
						<th scope="col">Team</th>
						<th scope="col" class="score">Score</th>
					</tr>
				</thead>
				<tbody>
					{#each board.teams as t (t.team)}
						<tr class:podium={t.rank <= 3}>
							<td class="rank">{t.rank}</td>
							<td>{t.team}</td>
							<td class="score">{t.score}<span class="max"> / {MAX_SCORE}</span></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="count">{board.teams.length} {board.teams.length === 1 ? 'team' : 'teams'}</p>
	{/if}
</section>

<style>
	.board {
		background-color: rgba(18, 27, 33, 0.92);
		border-top: 6px solid #ffd200;
		padding: 16px 20px 12px;
		box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
	}

	h2 {
		margin: 0 0 12px;
		font-size: 26px;
		text-decoration: 2px #e21833 underline;
		text-underline-offset: 6px;
	}

	.scroll {
		max-height: calc(40px + var(--visible-rows) * 44px);
		overflow-y: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		height: 44px;
		padding: 0 8px;
		text-align: left;
		border-bottom: 1px solid rgba(255, 255, 255, 0.15);
	}

	th {
		height: 40px;
		position: sticky;
		top: 0;
		z-index: 1; /* keep the header above the rows (incl. the faded "/ 120") as they scroll under it */
		background-color: #121b21;
		font-size: 14px;
		text-transform: uppercase;
		letter-spacing: 1px;
		color: #ffd200;
	}

	.rank {
		width: 3.5em;
	}

	.score {
		text-align: right;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.max {
		margin-left: 0.3em;
		opacity: 0.5;
		font-size: 0.85em;
	}

	tr.podium td {
		font-weight: bold;
	}

	tr.podium .rank {
		color: #ffd200;
	}

	.empty,
	.count {
		margin: 8px 0 0;
		font-size: 14px;
		opacity: 0.6;
	}
</style>