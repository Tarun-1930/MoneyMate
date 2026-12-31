import React, { useState } from 'react';
import { Users, Plus, Trash2, Check, ArrowRight } from 'lucide-react';
import { BillSplit, SplitParticipant } from '../../types';
import { calculateBillSettlements } from '../../utils/calculations';
import { formatINR, formatShortDate, generateId, getTodayISO } from '../../utils/format';

interface SplitBillToolProps {
  splits: BillSplit[];
  onAddSplit: (split: BillSplit) => void;
  onToggleSettle: (splitId: string, participantId: string) => void;
  onDeleteSplit: (split: BillSplit) => void;
}

export const SplitBillTool: React.FC<SplitBillToolProps> = ({
  splits,
  onAddSplit,
  onToggleSettle,
  onDeleteSplit,
}) => {
  const [title, setTitle] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [mode, setMode] = useState<'equal' | 'custom'>('equal');
  const [newFriend, setNewFriend] = useState('');
  const [members, setMembers] = useState<Array<{ id: string; name: string; share: string }>>([
    { id: 'm1', name: 'You', share: '' },
    { id: 'm2', name: 'Friend 1', share: '' },
  ]);
  const [paidById, setPaidById] = useState('m1');
  const [error, setError] = useState('');

  const addMember = () => {
    const clean = newFriend.trim();
    const id = generateId('p');
    setMembers((prev) => [
      ...prev,
      { id, name: clean || `Friend ${prev.length}`, share: '' },
    ]);
    setNewFriend('');
  };

  const removeMember = (id: string) => {
    if (members.length <= 2) return;
    setMembers((prev) => {
      const next = prev.filter((m) => m.id !== id);
      if (paidById === id && next[0]) setPaidById(next[0].id);
      return next;
    });
  };

  const updateMemberName = (id: string, name: string) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, name } : m)));
  };

  const updateMemberShare = (id: string, share: string) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, share } : m)));
  };

  const totalNum = Number(totalAmount) || 0;
  const equalSharePreview = members.length > 0 && totalNum > 0 ? totalNum / members.length : 0;

  const handleSaveSplit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a bill name (e.g., Dinner, Trip Cab).');
      return;
    }
    if (!Number.isFinite(totalNum) || totalNum <= 0) {
      setError('Please enter a valid total bill amount greater than ₹0.');
      return;
    }
    if (members.some((m) => !m.name.trim())) {
      setError('Every person needs a name.');
      return;
    }

    let participants: SplitParticipant[];
    if (mode === 'equal') {
      const baseShare = Math.floor((totalNum / members.length) * 100) / 100;
      const remainder = Math.round((totalNum - baseShare * members.length) * 100) / 100;
      participants = members.map((m, idx) => ({
        id: m.id,
        name: m.name.trim(),
        share: idx === 0 ? Math.round((baseShare + remainder) * 100) / 100 : baseShare,
        settled: m.id === paidById,
      }));
    } else {
      const sumShares = members.reduce((s, m) => s + (Number(m.share) || 0), 0);
      if (Math.abs(sumShares - totalNum) > 0.5) {
        setError(
          `Custom shares total ${formatINR(sumShares, true)}, which should match ${formatINR(totalNum, true)}.`
        );
        return;
      }
      participants = members.map((m) => ({
        id: m.id,
        name: m.name.trim(),
        share: Math.round((Number(m.share) || 0) * 100) / 100,
        settled: m.id === paidById,
      }));
    }

    onAddSplit({
      id: generateId('sp'),
      title: title.trim(),
      totalAmount: Math.round(totalNum * 100) / 100,
      paidById,
      date: getTodayISO(),
      mode,
      participants,
    });

    setTitle('');
    setTotalAmount('');
    setError('');
    setMembers((prev) => prev.map((m) => ({ ...m, share: '' })));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Create Split Form */}
        <form
          onSubmit={handleSaveSplit}
          className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#1D63DC] dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Split a New Bill
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Bill Name
              </label>
              <input
                type="text"
                placeholder="e.g., Dinner, Cab, Movie"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError('');
                }}
                maxLength={50}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Total Amount (INR)
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                placeholder="0"
                value={totalAmount}
                onChange={(e) => {
                  setTotalAmount(e.target.value);
                  setError('');
                }}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold tabular-nums text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Paid By
              </span>
              <select
                value={paidById}
                onChange={(e) => setPaidById(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name || 'Unnamed'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Split Type
              </span>
              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 h-11">
                <button
                  type="button"
                  onClick={() => setMode('equal')}
                  className={`rounded-lg text-xs font-semibold transition-colors ${
                    mode === 'equal'
                      ? 'bg-white dark:bg-[#0B1220] text-[#0B3B8C] dark:text-blue-300 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Equal
                </button>
                <button
                  type="button"
                  onClick={() => setMode('custom')}
                  className={`rounded-lg text-xs font-semibold transition-colors ${
                    mode === 'custom'
                      ? 'bg-white dark:bg-[#0B1220] text-[#0B3B8C] dark:text-blue-300 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Custom
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
              People ({members.length})
            </span>
            {members.map((m) => (
              <div key={m.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={m.name}
                  onChange={(e) => updateMemberName(m.id, e.target.value)}
                  placeholder="Name"
                  className="flex-1 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
                />
                {mode === 'custom' ? (
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="₹ Share"
                    value={m.share}
                    onChange={(e) => updateMemberShare(m.id, e.target.value)}
                    className="w-24 h-10 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold tabular-nums text-right text-slate-900 dark:text-white outline-none"
                  />
                ) : (
                  <span className="w-24 text-right text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums pr-1">
                    {equalSharePreview > 0 ? formatINR(equalSharePreview) : '—'}
                  </span>
                )}
                {members.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeMember(m.id)}
                    aria-label={`Remove ${m.name}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}

            <div className="flex gap-2 pt-1">
              <input
                type="text"
                placeholder="Add another friend"
                value={newFriend}
                onChange={(e) => setNewFriend(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addMember();
                  }
                }}
                className="flex-1 h-10 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-transparent text-sm text-slate-900 dark:text-white outline-none"
              />
              <button
                type="button"
                onClick={addMember}
                className="h-10 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] text-white text-sm font-semibold transition-colors"
          >
            Save Bill Split
          </button>
        </form>

        {/* Saved Splits */}
        <div className="lg:col-span-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white px-1">
            Who Owes Whom ({splits.length})
          </h3>
          {splits.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-8 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No split bills yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Split a dinner, cab, or trip bill to see exact settlements.
              </p>
            </div>
          ) : (
            splits.map((split) => {
              const payer = split.participants.find((p) => p.id === split.paidById);
              const transfers = calculateBillSettlements(split);
              return (
                <div
                  key={split.id}
                  className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">
                        {split.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {formatINR(split.totalAmount)} · Paid by {payer?.name || 'Unknown'} · {formatShortDate(split.date)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteSplit(split)}
                      aria-label={`Delete ${split.title}`}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Settlement summary */}
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/50 p-3.5 space-y-2">
                    {transfers.length === 0 ? (
                      <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <Check className="w-4 h-4" />
                        <span>Everyone is settled up</span>
                      </p>
                    ) : (
                      transfers.map((tr) => (
                        <div
                          key={`${tr.fromId}_${tr.toId}`}
                          className="flex items-center justify-between text-xs sm:text-sm"
                        >
                          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-medium">
                            <span>{tr.fromName}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            <span>{tr.toName}</span>
                          </span>
                          <span className="font-bold text-red-600 dark:text-red-400 tabular-nums">
                            {formatINR(tr.amount)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Participant settle buttons */}
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {split.participants.map((p) => {
                      const isPayer = p.id === split.paidById;
                      return (
                        <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                              {p.name}
                              {isPayer && (
                                <span className="ml-1.5 text-xs text-slate-400 font-normal">(Paid)</span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              Share: {formatINR(p.share)}
                            </p>
                          </div>
                          {isPayer ? (
                            <span className="text-xs font-medium text-slate-400">Payer</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onToggleSettle(split.id, p.id)}
                              className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold transition-colors ${
                                p.settled
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#0B3B8C] dark:bg-slate-800 dark:text-slate-300'
                              }`}
                            >
                              {p.settled ? 'Settled' : 'Mark Paid'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
