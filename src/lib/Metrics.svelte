<script lang="ts">
    import { generateDailyOverview, aggregateByYearAndMonth } from "./utils";
    import spreadSheet from "./../data/spreadsheet.json";

    // Start at the earliest recorded entry so backfilled history is included
    const firstDate = spreadSheet.reduce(
        (min, d) => (d.date < min ? d.date : min),
        spreadSheet[0].date,
    );
    const data = generateDailyOverview(spreadSheet, new Date(firstDate));
    const years = aggregateByYearAndMonth(data);

    const overall = {
        total: data.length,
        notRunning: years.reduce((sum, y) => sum + y.notRunning, 0),
    };

    // Most recent year starts unfolded, the rest folded
    let expanded = $state(new Set<string>(years.length ? [years[0].key] : []));

    function toggle(year: string) {
        const next = new Set(expanded);
        if (next.has(year)) next.delete(year);
        else next.add(year);
        expanded = next;
    }

    const allExpanded = $derived(expanded.size === years.length);

    function toggleAll() {
        expanded = allExpanded ? new Set() : new Set(years.map((y) => y.key));
    }

    function monthName(yearMonth: string): string {
        const [year, month] = yearMonth.split("-").map(Number);
        return new Date(year, month - 1).toLocaleString("default", {
            month: "long",
        });
    }
</script>

<div class="metrics">
    <div class="metrics-header">
        <a href="#/">&larr; Back to calendar</a>
        <h2>Metrics</h2>
        <p class="summary">
            Not running on {overall.notRunning} of {overall.total} recorded days
        </p>
        <button class="toggle-all" onclick={toggleAll}>
            {allExpanded ? "Fold all" : "Unfold all"}
        </button>
    </div>

    <table>
        <thead>
            <tr>
                <th>Period</th>
                <th class="num">Running</th>
                <th class="num">Not running</th>
                <th class="num">Share</th>
            </tr>
        </thead>
        {#each years as year}
            {@const open = expanded.has(year.key)}
            <tbody>
                <tr class="year-row" style="--pct: {year.notRunningPercent}%">
                    <th scope="row">
                        <button
                            class="year-toggle"
                            aria-expanded={open}
                            onclick={() => toggle(year.key)}
                        >
                            <span class="chevron" class:open>▸</span>
                            {year.key}
                        </button>
                    </th>
                    <td class="num">{year.running}</td>
                    <td class="num">{year.notRunning}</td>
                    <td class="num">{year.notRunningPercent}%</td>
                </tr>
                {#if open}
                    {#each year.months as month}
                        <tr class="month-row" style="--pct: {month.notRunningPercent}%">
                            <th scope="row">{monthName(month.key)}</th>
                            <td class="num">{month.running}</td>
                            <td class="num">{month.notRunning}</td>
                            <td class="num">{month.notRunningPercent}%</td>
                        </tr>
                    {/each}
                {/if}
            </tbody>
        {/each}
    </table>
</div>

<style>
    .metrics {
        max-width: 700px;
        margin: 0 auto 2em;
        padding: 0 1em;
    }

    .metrics-header {
        text-align: center;
        margin-bottom: 1.5em;
    }

    .summary {
        margin: 0 0 1em;
    }

    .toggle-all {
        font: inherit;
        font-size: 0.85em;
        padding: 0.3em 0.8em;
        border: 1px solid #999;
        border-radius: 999px;
        background: transparent;
        color: inherit;
        cursor: pointer;
    }

    table,
    thead,
    tbody {
        display: block;
        width: 100%;
    }

    /* Rows are grids so they can host the underlay bar */
    tr {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 4.5em 5.5em 5em;
        align-items: center;
    }

    th,
    td {
        padding: 0.45em 0.6em;
        text-align: left;
        font-weight: inherit;
    }

    thead tr {
        border-bottom: 1px solid #999;
    }

    thead th {
        font-size: 0.8em;
        color: #999;
    }

    .num {
        text-align: right;
        font-variant-numeric: tabular-nums;
    }

    .year-row {
        font-weight: 600;
        border-top: 1px solid rgba(153, 153, 153, 0.4);
    }

    .year-row th {
        font-weight: 600;
    }

    .month-row th {
        padding-left: 2.2em;
    }

    @media (max-width: 480px) {
        .month-row th {
            padding-left: 1.4em;
        }

        th,
        td {
            padding: 0.45em 0.3em;
        }

        thead th {
            font-size: 0.7em;
        }
    }

    .month-row {
        font-size: 0.95em;
    }

    .year-toggle {
        font: inherit;
        font-weight: 600;
        background: none;
        border: none;
        color: inherit;
        cursor: pointer;
        padding: 0;
        display: inline-flex;
        align-items: center;
        gap: 0.5em;
    }

    /* Underlay: a bar behind the row, as wide as the % not running */
    .year-row,
    .month-row {
        position: relative;
    }

    .year-row::before,
    .month-row::before {
        content: "";
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: var(--pct);
        background: rgba(215, 48, 39, 0.28);
        pointer-events: none;
    }

    .year-row {
        background: rgba(153, 153, 153, 0.12);
    }

    .year-row::before {
        background: rgba(215, 48, 39, 0.4);
    }

    .year-row > *,
    .month-row > * {
        position: relative;
    }

    .chevron {
        display: inline-block;
        transition: transform 0.15s;
    }

    .chevron.open {
        transform: rotate(90deg);
    }
</style>
