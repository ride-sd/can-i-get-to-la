<script lang="ts">
    import Calendar from "./lib/Calendar.svelte";
    import Metrics from "./lib/Metrics.svelte";

    // Minimal hash routing: "#/metrics" shows the metrics page
    let route = $state(window.location.hash);
</script>

<svelte:window onhashchange={() => (route = window.location.hash)} />

<main>
    <div class="pure-g center">
        <h1 class="title">Can I Take the Train to LA Today?</h1>
    </div>

    {#if route === "#/metrics"}
        <Metrics />
    {:else}
        <Calendar />
        <div class="pure-g center" style="margin-bottom: 1.5em;">
            <a href="#/metrics">See metrics by year and month</a>
        </div>
    {/if}

    <div class="pure-g center">
        <a href="https://www.ridesd.org/lossan" target="_blank"
            ><button class="button-xlarge pure-button button-success"
                >Let's Do Something About It</button
            ></a
        >
    </div>
</main>
