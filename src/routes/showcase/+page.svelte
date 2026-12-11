<!-- Only include this page during showcase -->

<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import MissionBoard from '$lib/leaderboard/MissionBoard.svelte';
	import { fetchRuns } from '$lib/leaderboard/sheet';
	import { buildBoards, type Board } from '$lib/leaderboard/ranking';
	import { MISSIONS, REFRESH_SECONDS } from '$lib/leaderboard/config';
	import { AWARDS, SHOW_AWARDS } from '$lib/leaderboard/awards';

	let boards: Board[] = [];
	let loaded = false;
	let failed = false;
	let lastUpdated = '';
	let timer: ReturnType<typeof setInterval> | undefined;
    
	$: hasResults = boards.some((b) => b.teams.length > 0);

	// Download sheet and build leaderboards
	async function refresh() {
		if (document.hidden) return;
		try {
			const runs = await fetchRuns();
			boards = buildBoards(runs, MISSIONS);
			loaded = true;
			failed = false;
			lastUpdated = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });
		} catch (err) {
			// Keep showing the last good leaderboards and try again next time.
			failed = true;
			console.error('[leaderboard]', err);
		}
	}

	// onMount only runs in the browser, so nothing is downloaded while the site is being built.
	onMount(() => {
		refresh();
		timer = setInterval(refresh, REFRESH_SECONDS * 1000);
		document.addEventListener('visibilitychange', refresh);
	});

	onDestroy(() => {
		if (timer) clearInterval(timer);
		if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', refresh);
	});
</script>

<svelte:head>
	<title>Showcase Leaderboard | Enes100</title>
</svelte:head>

<div class="text">
	<h1>Showcase Leaderboard<span></span></h1>

	<!-- Status line: live / last updated / problem -->
	<p class="status" aria-live="polite">
		{#if failed}
			<span class="warn">Live updates paused, reconnecting…</span>
			{#if lastUpdated}(showing results from {lastUpdated}){/if}
		{:else if loaded}
			<span class="dot" aria-hidden="true"></span> Live · updated {lastUpdated}
		{:else}
			Loading…
		{/if}
	</p>

	{#if hasResults}
		<div class="boards">
			{#each boards as board (board.mission)}
				<MissionBoard {board} />
			{/each}
		</div>
	{:else if loaded}
		<p class="waiting">Results will appear here as teams are scored.</p>
	{/if}

	<!-- Awards: hidden until SHOW_AWARDS is set to true in awards.ts -->
	{#if SHOW_AWARDS}
		<h1 class="awards-title">Award Winners<span></span></h1>
		<div class="awards">
			{#each AWARDS as a}
				<div class="award">
					<h2>{a.award}</h2>
					<p>{a.team}</p>
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	.text {
		padding: 2% 5% 60px;
	}

	h1 {
		font-size: 50px;
		margin-bottom: 8px;
	}

	h1 span {
		color: #ffd200;
	}

	.status {
		margin-top: 0;
		font-size: 16px;
		opacity: 0.85;
	}

	.warn {
		color: #ffd200;
	}

	/* small pulsing "live" dot */
	.dot {
		display: inline-block;
		width: 10px;
		height: 10px;
		margin-right: 4px;
		border-radius: 50%;
		background-color: #e21833;
		animation: pulse 2s infinite;
	}

	@keyframes pulse {
		50% {
			opacity: 0.3;
		}
	}

	/* 3 boards per row on wide screens, fewer on smaller ones */
	.boards {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 30px;
		margin-top: 30px;
	}

	@media (max-width: 1200px) {
		.boards {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 760px) {
		.boards {
			grid-template-columns: 1fr;
		}
		h1 {
			font-size: 38px;
		}
	}

	.waiting {
		font-size: 20px;
		margin-top: 40px;
		opacity: 0.8;
	}

	.awards-title {
		margin-top: 70px;
	}

	.awards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
		gap: 30px;
		margin-top: 20px;
	}

	.award {
		background-color: #121b21;
		/* background-color: rgba(255, 255, 255, 0.15); */
		color: white;
		padding: 20px 30px;
		outline: 2px solid #ffd200;
		outline-offset: 10px;
		text-align: center;
	}

	.award h2 {
		margin: 0 0 8px;
		font-size: 24px;
		text-decoration: 2px #e21833 underline;
		text-underline-offset: 6px;
	}

	.award p {
		margin: 0;
		font-size: 22px;
		white-space: pre-line; /* makes \n in awards.ts start a new line */
	}
</style>