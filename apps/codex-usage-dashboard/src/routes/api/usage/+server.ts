import { env } from '$env/dynamic/private';
import { json } from '@sveltejs/kit';

type UsageBucket = {
  start_time?: number;
  end_time?: number;
  results?: Array<Record<string, unknown>>;
};

type DayUsage = {
  date: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  costUsd: number;
};

function asNumber(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function toIsoDay(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toISOString().slice(0, 10);
}

async function fetchOpenAI(path: string, query: Record<string, string>): Promise<Record<string, unknown>> {
  const apiKey =   env.OPENAI_ADMIN_KEY || env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('Missing OPENAI_ADMIN_KEY (or OPENAI_API_KEY)');
  }

  if (apiKey.startsWith('sk-proj-')) {
    throw new Error(
      'OPENAI key is a project key (`sk-proj-*`). Organization usage/cost endpoints require an admin key with `api.usage.read` scope.'
    );
  }

  const url = new URL(`https://api.openai.com/v1${path}`);
  for (const [key, value] of Object.entries(query)) {
    url.searchParams.set(key, value);
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`
  };

  if (env.OPENAI_ORG_ID) {
    headers['OpenAI-Organization'] = env.OPENAI_ORG_ID;
  }

  if (env.OPENAI_PROJECT_ID) {
    headers['OpenAI-Project'] = env.OPENAI_PROJECT_ID;
  }

  const response = await fetch(url, { headers });
  if (!response.ok) {
    const message = await response.text();
    if (response.status === 403 && message.includes('Missing scopes: api.usage.read')) {
      throw new Error(
        'OpenAI API error (403): missing `api.usage.read`. Use an Organization Admin API key (not a project key) for OPENAI_ADMIN_KEY.'
      );
    }
    throw new Error(`OpenAI API error (${response.status}): ${message}`);
  }

  return (await response.json()) as Record<string, unknown>;
}

export async function GET({ url }) {
  const days = Math.min(31, Math.max(1, asNumber(url.searchParams.get('days') ?? 7)));
  const endTime = Math.floor(Date.now() / 1000);
  const startTime = endTime - days * 24 * 60 * 60;

  try {
    const [usageResponse, modelResponse, costResponse] = await Promise.all([
      fetchOpenAI('/organization/usage/completions', {
        start_time: String(startTime),
        end_time: String(endTime),
        bucket_width: '1d',
        limit: String(days)
      }),
      fetchOpenAI('/organization/usage/completions', {
        start_time: String(startTime),
        end_time: String(endTime),
        bucket_width: '1d',
        limit: String(days),
        'group_by[0]': 'model'
      }),
      fetchOpenAI('/organization/costs', {
        start_time: String(startTime),
        end_time: String(endTime),
        bucket_width: '1d',
        limit: String(days)
      })
    ]);

    const usageData = (usageResponse.data as UsageBucket[]) ?? [];
    const modelData = (modelResponse.data as UsageBucket[]) ?? [];
    const costData = (costResponse.data as UsageBucket[]) ?? [];

    const dayMap = new Map<string, DayUsage>();
    for (const bucket of usageData) {
      const start = asNumber(bucket.start_time);
      if (!start) {
        continue;
      }
      const day = toIsoDay(start);
      const row: DayUsage = {
        date: day,
        requests: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        costUsd: 0
      };

      for (const result of bucket.results ?? []) {
        row.requests += asNumber(result.num_model_requests ?? result.requests);
        row.inputTokens += asNumber(result.input_tokens);
        row.outputTokens += asNumber(result.output_tokens);
      }

      row.totalTokens = row.inputTokens + row.outputTokens;
      dayMap.set(day, row);
    }

    for (const bucket of costData) {
      const start = asNumber(bucket.start_time);
      if (!start) {
        continue;
      }
      const day = toIsoDay(start);
      const row = dayMap.get(day) ?? {
        date: day,
        requests: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        costUsd: 0
      };

      for (const result of bucket.results ?? []) {
        const amount = (result.amount as Record<string, unknown>) ?? {};
        row.costUsd += asNumber(amount.value);
      }

      dayMap.set(day, row);
    }

    const perDay = Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    const totals = perDay.reduce(
      (acc, day) => {
        acc.requests += day.requests;
        acc.inputTokens += day.inputTokens;
        acc.outputTokens += day.outputTokens;
        acc.totalTokens += day.totalTokens;
        acc.costUsd += day.costUsd;
        return acc;
      },
      {
        requests: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        costUsd: 0
      }
    );

    const modelMap = new Map<string, { model: string; requests: number; tokens: number }>();
    for (const bucket of modelData) {
      for (const result of bucket.results ?? []) {
        const model = String(result.model ?? 'unknown');
        const current = modelMap.get(model) ?? { model, requests: 0, tokens: 0 };
        const input = asNumber(result.input_tokens);
        const output = asNumber(result.output_tokens);
        current.requests += asNumber(result.num_model_requests ?? result.requests);
        current.tokens += input + output;
        modelMap.set(model, current);
      }
    }

    const byModel = Array.from(modelMap.values()).sort((a, b) => b.tokens - a.tokens);

    return json({
      range: {
        days,
        startDate: toIsoDay(startTime),
        endDate: toIsoDay(endTime)
      },
      totals,
      perDay,
      byModel
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return json(
      {
        error: message
      },
      { status: 500 }
    );
  }
}
