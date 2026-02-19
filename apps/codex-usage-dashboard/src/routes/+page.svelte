<script lang="ts">
  import { onMount } from 'svelte';

  type Totals = {
    requests: number;
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    costUsd: number;
  };

  type DayUsage = {
    date: string;
    requests: number;
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    costUsd: number;
  };

  type ModelUsage = {
    model: string;
    requests: number;
    tokens: number;
  };

  type UsageResponse = {
    range: {
      days: number;
      startDate: string;
      endDate: string;
    };
    totals: Totals;
    perDay: DayUsage[];
    byModel: ModelUsage[];
    error?: string;
  };

  let days = 7;
  let loading = false;
  let error = '';
  let data: UsageResponse | null = null;

  async function loadUsage() {
    loading = true;
    error = '';
    try {
      const response = await fetch(`/api/usage?days=${days}`);
      const payload = (await response.json()) as UsageResponse;
      if (!response.ok) {
        throw new Error(payload.error ?? 'Failed to fetch usage');
      }
      data = payload;
      console.log(payload, 'payload');
    } catch (err) {
      data = null;
      error = err instanceof Error ? err.message : 'Failed to fetch usage';
    } finally {
      loading = false;
    }
  }

  onMount(loadUsage);

  $: maxTokens = Math.max(1, ...(data?.perDay ?? []).map((d) => d.totalTokens));
</script>

<svelte:head>
  <title>Codex Usage Dashboard</title>
  <meta name="description" content="Live OpenAI account usage dashboard for Codex and related models." />
</svelte:head>

<main class="page">
  <section class="hero">
    <h1>Codex Real Usage Dashboard</h1>
    <p>Pulls data from OpenAI organization usage and costs APIs.</p>
  </section>

  <section class="panel controls">
    <label>
      Range
      <select bind:value={days}>
        <option value={7}>Last 7 days</option>
        <option value={14}>Last 14 days</option>
        <option value={30}>Last 30 days</option>
      </select>
    </label>
    <button on:click={loadUsage} disabled={loading}>{loading ? 'Loading...' : 'Refresh'}</button>
  </section>

  {#if error}
    <section class="panel error">
      <h2>Could not load real usage</h2>
      <p>{error}</p>
      <p class="hint">
        Set `OPENAI_ADMIN_KEY` to an org admin key with `api.usage.read` (and optional `OPENAI_ORG_ID`), then restart dev server.
      </p>
    </section>
  {:else if !data}
    <section class="panel">
      <p>Loading usage...</p>
    </section>
  {:else}
    <section class="stats-grid">
      <article class="panel stat">
        <h3>Total Requests</h3>
        <p>{data.totals.requests.toLocaleString()}</p>
      </article>
      <article class="panel stat">
        <h3>Total Tokens</h3>
        <p>{data.totals.totalTokens.toLocaleString()}</p>
        <small>In: {data.totals.inputTokens.toLocaleString()} / Out: {data.totals.outputTokens.toLocaleString()}</small>
      </article>
      <article class="panel stat">
        <h3>Total Spend</h3>
        <p>${data.totals.costUsd.toFixed(2)}</p>
      </article>
      <article class="panel stat">
        <h3>Date Range</h3>
        <p>{data.range.startDate}</p>
        <small>to {data.range.endDate}</small>
      </article>
    </section>

    <section class="grid-2">
      <article class="panel">
        <h2>Daily Tokens</h2>
        <div class="bars">
          {#each data.perDay as day (day.date)}
            <div class="bar-row">
              <div class="bar-label">{day.date.slice(5)}</div>
              <div class="bar-wrap">
                <div class="bar" style={`width: ${(day.totalTokens / maxTokens) * 100}%`}></div>
              </div>
              <div class="bar-value">{day.totalTokens.toLocaleString()}</div>
            </div>
          {/each}
        </div>
      </article>

      <article class="panel">
        <h2>Usage by Model</h2>
        {#if data.byModel.length === 0}
          <p>No model usage returned for this range.</p>
        {:else}
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Requests</th>
                  <th>Tokens</th>
                </tr>
              </thead>
              <tbody>
                {#each data.byModel as row (row.model)}
                  <tr>
                    <td>{row.model}</td>
                    <td>{row.requests.toLocaleString()}</td>
                    <td>{row.tokens.toLocaleString()}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      </article>
    </section>

    <section class="panel">
      <h2>Daily Usage + Cost</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Requests</th>
              <th>Input Tokens</th>
              <th>Output Tokens</th>
              <th>Total Tokens</th>
              <th>Cost (USD)</th>
            </tr>
          </thead>
          <tbody>
            {#each data.perDay as row (row.date)}
              <tr>
                <td>{row.date}</td>
                <td>{row.requests.toLocaleString()}</td>
                <td>{row.inputTokens.toLocaleString()}</td>
                <td>{row.outputTokens.toLocaleString()}</td>
                <td>{row.totalTokens.toLocaleString()}</td>
                <td>${row.costUsd.toFixed(2)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  {/if}
</main>

<style>
  :global(:root) {
    --bg-card: rgba(255, 255, 255, 0.78);
    --bg-card-strong: #ffffff;
    --line-soft: #d7e5ff;
    --line-strong: #c8dbff;
    --text-main: #122849;
    --text-muted: #4d6488;
    --brand-a: #2a62ff;
    --brand-b: #13b1ff;
    --danger: #c84f4f;
  }

  .page {
    max-width: 1180px;
    margin: 0 auto;
    padding: 2.2rem 1rem 3rem;
    display: grid;
    gap: 1.15rem;
  }

  .hero {
    padding: 1.4rem 1.1rem 0.35rem;
  }

  .hero h1 {
    margin: 0;
    font-family: 'Montserrat', 'Poppins', sans-serif;
    letter-spacing: 0.01em;
    color: var(--text-main);
    font-size: clamp(1.75rem, 3vw, 2.55rem);
  }

  .hero p {
    margin: 0.65rem 0 0;
    color: var(--text-muted);
    font-size: 1.02rem;
  }

  .panel {
    background: var(--bg-card);
    border: 1px solid var(--line-soft);
    border-radius: 18px;
    padding: 1.15rem;
    backdrop-filter: blur(8px);
    box-shadow: 0 20px 44px rgba(29, 63, 126, 0.08);
  }

  .controls {
    background: var(--bg-card-strong);
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: 0.95rem;
    border: 1px solid var(--line-strong);
  }

  .controls label {
    min-width: 180px;
  }

  label {
    display: grid;
    gap: 0.4rem;
    font-family: 'Poppins', 'Nunito', sans-serif;
    font-size: 0.88rem;
    font-weight: 600;
    color: #234067;
  }

  select {
    border: 1px solid var(--line-strong);
    border-radius: 11px;
    padding: 0.6rem 0.72rem;
    font: inherit;
    background: #f9fcff;
    color: var(--text-main);
    outline: none;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }

  select:focus {
    border-color: #8db0ff;
    box-shadow: 0 0 0 3px rgba(79, 133, 255, 0.18);
  }

  button {
    border: 0;
    background: linear-gradient(115deg, var(--brand-a), var(--brand-b));
    color: white;
    border-radius: 11px;
    padding: 0.72rem 1.05rem;
    font-family: 'Poppins', 'Nunito', sans-serif;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 10px 20px rgba(35, 100, 255, 0.25);
    transition: transform 0.16s ease, box-shadow 0.16s ease;
  }

  button:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 14px 24px rgba(35, 100, 255, 0.28);
  }

  button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
    box-shadow: none;
  }

  .stats-grid {
    display: grid;
    gap: 1.05rem;
    grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
  }

  .stat {
    position: relative;
    overflow: hidden;
    background: linear-gradient(180deg, #ffffff 0%, #f7fbff 100%);
  }

  .stat::after {
    content: '';
    position: absolute;
    inset: auto -20px -20px auto;
    width: 86px;
    height: 86px;
    border-radius: 999px;
    background: radial-gradient(circle, rgba(48, 113, 255, 0.14), transparent 68%);
  }

  .stat h3 {
    margin: 0;
    font-family: 'Poppins', sans-serif;
    color: #3c5781;
    font-size: 0.86rem;
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }

  .stat p {
    margin: 0.5rem 0 0;
    font-family: 'Montserrat', 'Poppins', sans-serif;
    color: #0f2546;
    font-size: 1.52rem;
    font-weight: 800;
  }

  .stat small {
    color: #516d96;
  }

  .grid-2 {
    display: grid;
    gap: 1.05rem;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  }

  h2 {
    margin: 0 0 0.8rem;
    font-family: 'Montserrat', 'Poppins', sans-serif;
    font-size: 1.08rem;
    color: var(--text-main);
  }

  .bars {
    display: grid;
    gap: 0.62rem;
  }

  .bar-row {
    display: grid;
    align-items: center;
    grid-template-columns: 64px 1fr 112px;
    gap: 0.6rem;
    font-size: 0.88rem;
  }

  .bar-wrap {
    height: 11px;
    background: #e6efff;
    border-radius: 999px;
    overflow: hidden;
  }

  .bar {
    height: 100%;
    background: linear-gradient(95deg, var(--brand-a), var(--brand-b));
  }

  .bar-label {
    color: #385174;
    font-weight: 600;
  }

  .bar-value {
    text-align: right;
    color: #233e67;
    font-weight: 700;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.88rem;
  }

  th,
  td {
    text-align: left;
    padding: 0.62rem 0.48rem;
    border-bottom: 1px solid #e4edff;
    white-space: nowrap;
  }

  th {
    font-family: 'Poppins', sans-serif;
    color: #3c5782;
    font-size: 0.76rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    background: #f7faff;
  }

  .table-wrap {
    overflow-x: auto;
    border: 1px solid #e3edff;
    border-radius: 12px;
    background: #fff;
  }

  .error {
    border-color: #efc6c6;
    background: #fff8f8;
  }

  .hint {
    color: var(--danger);
  }

  @media (max-width: 700px) {
    .page {
      padding: 1.3rem 0.75rem 2.1rem;
    }

    .hero {
      padding: 0.9rem 0.2rem 0.2rem;
    }

    .controls {
      flex-direction: column;
      align-items: stretch;
    }

    .controls label {
      min-width: 0;
    }

    button {
      width: 100%;
    }

    .bar-row {
      grid-template-columns: 56px 1fr 86px;
      gap: 0.45rem;
      font-size: 0.82rem;
    }
  }
</style>
