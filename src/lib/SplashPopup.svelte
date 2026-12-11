<!-- Home page announcement popup
Hide/show controlled by SHOW_SPLASH -->

<script lang="ts">
    import { onMount, tick } from "svelte";

    const SHOW_SPLASH = true;
    const SHOW_ONCE_PER_VISIT = true;

    const STORAGE_KEY = "splash-dismissed";
    let open = false;
    let closeButton: HTMLButtonElement;

    onMount(async () => {
        if (!SHOW_SPLASH) return;
        if (SHOW_ONCE_PER_VISIT && alreadyDismissed()) return;
        open = true;
        await tick();
        closeButton?.focus();
    });

    function close() {
        open = false;
        if (SHOW_ONCE_PER_VISIT) {
            try {
                sessionStorage.setItem(STORAGE_KEY, "1");
            } catch {
            }
        }
    }

    function alreadyDismissed(): boolean {
        try {
            return sessionStorage.getItem(STORAGE_KEY) === "1";
        } catch {
            return false;
        }
    }

    function onKeydown(event: KeyboardEvent) {
        if (open && event.key === "Escape") close();
    }
</script>

<svelte:window on:keydown={onKeydown} />

{#if open}
    <!-- clicking outside the box closes the popup -->
    <!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
    <div class="backdrop" on:click|self={close}>
        <div class="box" role="dialog" aria-modal="true" aria-labelledby="splash-title">
            <button class="close" bind:this={closeButton} on:click={close} aria-label="Close">✕</button>
            <!-- <h2 id="splash-title">Are You Ready?<span></span></h2>
            <p>It's almost showcase time! Stop by the labs from 10am-2pm on 12/11 to view the highest-scoring OTVs from all 23 sections. Mission and design awards will be announced at the end!</p> -->
            <!-- <h2 id="splash-title">It's Showcase Time!<span></span></h2>
            <p>Today, top teams from all 23 sections are showing off their OTVs in a course-wide exhibition. Stop by the labs from 10am-2pm to see them in action. Mission and design awards will be announced at the end!</p>
            <a class="action" href="/showcase" on:click={close}>View the Leaderboard</a> -->
            <h2 id="splash-title">That’s a Wrap!<span></span></h2>
            <p>Congratulations to all our teams on an incredible showcase. Check out the final standings and award winners on the leaderboard.</p>
            <a class="action" href="/showcase" on:click={close}>View the Leaderboard</a>
        </div>
    </div>
{/if}

<style>
    .backdrop {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background-color: rgba(0, 0, 0, 0.7);
        animation: fade-in 0.2s ease-out;
    }

    .box {
        position: relative;
        width: 100%;
        max-width: 560px;
        max-height: 90vh;
        overflow-y: auto;
        padding: 40px 40px 32px;
        background-color: #121b21;
        color: white;
        border-top: 10px solid #ffd200;
        outline: 2px solid white;
        outline-offset: 10px;
        text-align: center;
        animation: pop-in 0.25s ease-out;
    }

    .close {
        position: absolute;
        top: 10px;
        right: 12px;
        width: 40px;
        height: 40px;
        border: none;
        background: transparent;
        color: white;
        font-size: 24px;
        cursor: pointer;
    }

    .close:hover,
    .close:focus-visible {
        color: #ffd200;
    }

    h2 {
        margin: 0 0 16px;
        font-size: 36px;
    }

    h2 span {
        color: #ffd200;
    }

    p {
        margin: 0 0 24px;
        font-size: 18px;
        line-height: 1.6;
    }

    .action {
        display: inline-block;
        padding: 12px 28px;
        background-color: #e21833;
        color: white;
        font-weight: bold;
        text-decoration: none;
    }

    .action:hover,
    .action:focus-visible {
        background-color: #ffd200;
        color: black;
    }

    @keyframes fade-in {
        from {
            opacity: 0;
        }
    }

    @keyframes pop-in {
        from {
            opacity: 0;
            transform: scale(0.95);
        }
    }

    @media (max-width: 500px) {
        .box {
            padding: 36px 20px 24px;
        }
        h2 {
            font-size: 28px;
        }
    }
</style>
