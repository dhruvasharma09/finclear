import { Configuration, PlaidApi, PlaidEnvironments } from 'plaid';
import { createClient } from '@supabase/supabase-js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', CORS_HEADERS['Access-Control-Allow-Origin']);
  res.setHeader('Access-Control-Allow-Methods', CORS_HEADERS['Access-Control-Allow-Methods']);
  res.setHeader('Access-Control-Allow-Headers', CORS_HEADERS['Access-Control-Allow-Headers']);
}

function normalizeCategory(transaction) {
  const primary = (transaction.personal_finance_category?.primary || '').toLowerCase();
  const detailed = (transaction.personal_finance_category?.detailed || '').toLowerCase();
  const text = `${primary} ${detailed} ${transaction.name || ''}`.toLowerCase();

  if (text.includes('food') || text.includes('restaurant') || text.includes('grocery')) return 'food';
  if (text.includes('transport') || text.includes('uber') || text.includes('lyft') || text.includes('gas')) {
    return 'transport';
  }
  if (
    text.includes('entertainment') ||
    text.includes('netflix') ||
    text.includes('spotify') ||
    text.includes('hulu') ||
    text.includes('movie')
  ) {
    return 'entertainment';
  }
  return 'other';
}

function detectFeeType(name) {
  const n = (name || '').toLowerCase();
  if (n.includes('overdraft')) return 'overdraft';
  if (n.includes('atm') && n.includes('fee')) return 'atm';
  if (n.includes('maintenance') || n.includes('service fee') || n.includes('monthly fee')) return 'maintenance';
  return null;
}

function detectRecurringCharges(transactions) {
  const byName = new Map();
  for (const txn of transactions) {
    const key = (txn.merchant_name || txn.name || '').trim().toLowerCase();
    if (!key) continue;
    if (!byName.has(key)) byName.set(key, []);
    byName.get(key).push(txn);
  }

  const recurring = [];
  for (const [name, txns] of byName.entries()) {
    if (txns.length < 2) continue;
    const sorted = [...txns].sort((a, b) => new Date(a.date) - new Date(b.date));
    const latest = sorted[sorted.length - 1];
    const prior = sorted[sorted.length - 2];
    const dayGap = Math.round((new Date(latest.date) - new Date(prior.date)) / (1000 * 60 * 60 * 24));
    if (dayGap >= 25 && dayGap <= 35) {
      const nextDate = new Date(latest.date);
      nextDate.setDate(nextDate.getDate() + dayGap);
      recurring.push({
        name: latest.merchant_name || latest.name,
        amount: latest.amount,
        cadence_days: dayGap,
        next_estimated_date: nextDate.toISOString().slice(0, 10),
      });
    }
  }

  recurring.sort((a, b) => a.next_estimated_date.localeCompare(b.next_estimated_date));
  return recurring.slice(0, 10);
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    setCors(res);
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    setCors(res);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const plaidClientId = process.env.PLAID_CLIENT_ID;
  const plaidSecret = process.env.PLAID_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_KEY;

  if (!plaidClientId || !plaidSecret || !supabaseUrl || !supabaseKey) {
    setCors(res);
    return res.status(500).json({ error: 'Missing required environment variables' });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data: tokenRow, error: tokenError } = await supabase
      .from('user_tokens')
      .select('access_token')
      .eq('user_id', 'demo-user-1')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (tokenError || !tokenRow?.access_token) {
      setCors(res);
      return res.status(404).json({ error: 'No access token found for demo-user-1' });
    }

    const plaidClient = new PlaidApi(
      new Configuration({
        basePath: PlaidEnvironments.sandbox,
        baseOptions: {
          headers: {
            'PLAID-CLIENT-ID': plaidClientId,
            'PLAID-SECRET': plaidSecret,
          },
        },
      })
    );

    const accessToken = tokenRow.access_token;

    const balanceResp = await plaidClient.accountsBalanceGet({ access_token: accessToken });
    const accounts = balanceResp.data.accounts || [];
    const primaryAccount = accounts[0];

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 30);

    const txnResp = await plaidClient.transactionsGet({
      access_token: accessToken,
      start_date: startDate.toISOString().slice(0, 10),
      end_date: endDate.toISOString().slice(0, 10),
    });

    const transactions = txnResp.data.transactions || [];
    const expenses = transactions.filter((t) => t.amount > 0);
    const totalMonthlySpend = expenses.reduce((sum, t) => sum + t.amount, 0);

    const categories = { food: 0, transport: 0, entertainment: 0, other: 0 };
    for (const txn of expenses) {
      const category = normalizeCategory(txn);
      categories[category] += txn.amount;
    }

    const fees = [];
    for (const txn of expenses) {
      const feeType = detectFeeType(txn.name);
      if (feeType) {
        fees.push({
          type: feeType,
          name: txn.name,
          amount: txn.amount,
          date: txn.date,
          avoidable: true,
        });
      }
    }

    const upcomingRecurringCharges = detectRecurringCharges(expenses);

    const userData = {
      user_id: 'demo-user-1',
      fetched_at: new Date().toISOString(),
      balance: {
        current: primaryAccount?.balances?.current ?? 0,
        available: primaryAccount?.balances?.available ?? 0,
        pending:
          (primaryAccount?.balances?.current ?? 0) - (primaryAccount?.balances?.available ?? 0),
        account_name: primaryAccount?.name ?? null,
        account_type: primaryAccount?.type ?? null,
      },
      monthly_spend: {
        last_30_days_total: Number(totalMonthlySpend.toFixed(2)),
        categories: {
          food: Number(categories.food.toFixed(2)),
          transport: Number(categories.transport.toFixed(2)),
          entertainment: Number(categories.entertainment.toFixed(2)),
          other: Number(categories.other.toFixed(2)),
        },
      },
      fees: {
        total_last_30_days: Number(fees.reduce((sum, f) => sum + f.amount, 0).toFixed(2)),
        detected: fees,
      },
      upcoming_recurring_charges: upcomingRecurringCharges,
      transactions: expenses.map((txn) => ({
        id: txn.transaction_id,
        name: txn.merchant_name || txn.name,
        amount: txn.amount,
        date: txn.date,
        category: normalizeCategory(txn),
        pending: txn.pending,
      })),
    };

    setCors(res);
    return res.status(200).json({ userData });
  } catch (error) {
    setCors(res);
    return res.status(500).json({
      error: 'Failed to fetch Plaid data',
      details: error instanceof Error ? error.message : String(error),
    });
  }
}
