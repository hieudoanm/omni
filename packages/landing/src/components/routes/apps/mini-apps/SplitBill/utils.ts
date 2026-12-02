export const CURRENCIES = [
  'VND',
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'KRW',
  'THB',
  'ILS',
  'INR',
  'AUD',
  'CAD',
  'SGD',
];

export interface Person {
  name: string;
  paid: number;
  owes: number;
}

export interface Settlement {
  from: string;
  to: string;
  amount: number;
}

export interface EqualResult {
  tipAmount: number;
  taxAmount: number;
  total: number;
  perPerson: number;
}

export const equalResult = (
  bill: number,
  people: number,
  tip: number,
  tax: number,
): EqualResult => {
  const tipAmount = bill * (tip / 100);
  const taxAmount = bill * (tax / 100);
  const total = bill + tipAmount + taxAmount;
  return { tipAmount, taxAmount, total, perPerson: total / Math.max(1, people) };
};

export const totalPaid = (persons: Person[]): number =>
  persons.reduce((s, p) => s + (p.paid || 0), 0);

export const equalShare = (persons: Person[]): number => totalPaid(persons) / (persons.length || 1);

export const computedPersons = (persons: Person[], splitEqually: boolean): Person[] => {
  if (!splitEqually) return persons;
  const share = equalShare(persons);
  return persons.map((p) => ({ name: p.name, paid: p.paid, owes: share }));
};

export const computedTotalOwes = (persons: Person[], splitEqually: boolean): number =>
  computedPersons(persons, splitEqually).reduce((s, p) => s + (p.owes || 0), 0);

// Greedy minimal transfers: net = paid - owes per person.
export const calculateSettlements = (persons: Person[]): Settlement[] => {
  const net = persons.map((p) => ({
    name: p.name.trim() || '?',
    net: (p.paid || 0) - (p.owes || 0),
  }));
  const creditors = net.filter((n) => n.net > 0).sort((a, b) => b.net - a.net);
  const debtors = net.filter((n) => n.net < 0).sort((a, b) => a.net - b.net);
  const settlements: Settlement[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(-debtor.net, creditor.net);
    settlements.push({ from: debtor.name, to: creditor.name, amount });
    debtor.net += amount;
    creditor.net -= amount;
    if (debtor.net === 0) i++;
    if (creditor.net === 0) j++;
  }
  return settlements;
};

export const money = (value: number | null | undefined, currency: string): string => {
  if (value == null || isNaN(value)) return '—';
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
    }).format(value);
  } catch {
    return value.toFixed(2) + ' ' + currency;
  }
};

export const summaryText = (
  tab: 'equal' | 'settle',
  state: {
    bill: number;
    people: number;
    tip: number;
    tax: number;
    persons: Person[];
    splitEqually: boolean;
    settlements: Settlement[] | null;
  },
  currency: string,
): string => {
  const m = (v: number) => money(v, currency);
  const lines: string[] = [];
  if (tab === 'equal') {
    const r = equalResult(state.bill, state.people, state.tip, state.tax);
    lines.push('Split Bill — Equal Split');
    lines.push('Bill: ' + m(state.bill));
    lines.push('People: ' + state.people);
    lines.push('Tip (' + state.tip + '%): ' + m(r.tipAmount));
    lines.push('Tax (' + state.tax + '%): ' + m(r.taxAmount));
    lines.push('Total: ' + m(r.total));
    lines.push('Per person: ' + m(r.perPerson));
  } else {
    lines.push('Split Bill — Who Owes Who');
    computedPersons(state.persons, state.splitEqually).forEach((p) => {
      lines.push((p.name || '?') + ' — paid ' + m(p.paid) + ', owes ' + m(p.owes));
    });
    if (state.settlements && state.settlements.length) {
      lines.push('');
      lines.push('Settlements:');
      state.settlements.forEach((s) => {
        lines.push(s.from + ' pays ' + s.to + ' ' + m(s.amount));
      });
    } else if (state.settlements) {
      lines.push('All settled ✓');
    }
  }
  return lines.join('\n');
};
