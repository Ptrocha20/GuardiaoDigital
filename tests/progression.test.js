/* Testes da progressão e das contas locais. Correr com: npm test */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applyResult, currentStreak, emptyProgress, isUnlocked, levelInfo, mergeProgress, nextStreak, starsFor, xpFor,
} from '../src/data/progression.js';
import { createLocalAuth, DEV_CODE } from '../src/data/auth/localAuth.js';
import { passwordError } from '../src/data/validation.js';

test('níveis: 0, 100, 300, 600 XP', () => {
  assert.equal(levelInfo(0).level, 1);
  assert.equal(levelInfo(99).level, 1);
  assert.equal(levelInfo(100).level, 2);
  assert.equal(levelInfo(300).level, 3);
  assert.equal(levelInfo(599).level, 3);
  assert.equal(levelInfo(150).into, 50);
  assert.equal(levelInfo(150).needed, 200);
});

test('estrelas por percentagem', () => {
  assert.equal(starsFor(6, 6), 3);
  assert.equal(starsFor(5, 6), 2);
  assert.equal(starsFor(3, 6), 1);
  assert.equal(starsFor(2, 6), 0);
});

test('setores abrem com 1 estrela no anterior', () => {
  const p = emptyProgress();
  assert.ok(isUnlocked(p, 'phishing'));
  assert.ok(!isUnlocked(p, 'passwords'));
  assert.ok(isUnlocked({ ...p, stars: { phishing: 1 } }, 'passwords'));
});

test('XP: quiz perfeito tem bónus, roleta dobra', () => {
  assert.equal(xpFor({ game: 'quiz', correct: 6, total: 6, speedBonus: 10 }), 60 + 10 + 25);
  assert.equal(xpFor({ game: 'quiz', correct: 3, total: 6 }), 30);
  assert.equal(xpFor({ game: 'quiz', correct: 3, total: 6, doubleXp: true }), 60);
  assert.equal(xpFor({ game: 'firewall', score: 120 }), 60);
  assert.equal(xpFor({ game: 'quiz', correct: 0, total: 6 }), 5, 'terminar dá sempre um mínimo');
  assert.equal(xpFor({ game: 'firewall', score: 0 }), 5);
});

test('streak: dias seguidos sobem, falhar um dia recomeça', () => {
  let s = { count: 0, lastDay: null };
  s = nextStreak(s, '2026-10-18');
  s = nextStreak(s, '2026-10-19');
  s = nextStreak(s, '2026-10-19');
  assert.deepEqual(s, { count: 2, lastDay: '2026-10-19' });
  assert.equal(currentStreak(s, '2026-10-20'), 2);
  assert.equal(currentStreak(s, '2026-10-21'), 0);
  assert.deepEqual(nextStreak(s, '2026-10-22'), { count: 1, lastDay: '2026-10-22' });
  // passagem de mês
  assert.deepEqual(nextStreak({ count: 4, lastDay: '2026-10-31' }, '2026-11-01'), { count: 5, lastDay: '2026-11-01' });
});

test('applyResult guarda o melhor e dá conquistas uma só vez', () => {
  const now = new Date(2026, 9, 20, 12);
  const r1 = applyResult(emptyProgress(), { game: 'quiz', sectorId: 'phishing', correct: 6, total: 6 }, now);
  assert.equal(r1.summary.stars, 3);
  assert.deepEqual(r1.summary.newAchievements, ['first_game', 'perfect_quiz']);
  const r2 = applyResult(r1.progress, { game: 'quiz', sectorId: 'phishing', correct: 3, total: 6 }, now);
  assert.equal(r2.progress.stars.phishing, 3, 'pior resultado não tira estrelas');
  assert.deepEqual(r2.summary.newAchievements, []);
  assert.equal(r2.progress.stats.games, 2);
});

test('applyResult: roleta gasta o bónus do dia', () => {
  const now = new Date(2026, 9, 20, 12);
  const { progress } = applyResult(emptyProgress(), { game: 'quiz', sectorId: 'backup', correct: 4, total: 6, doubleXp: true }, now);
  assert.equal(progress.lastSpinDay, '2026-10-20');
});

test('mergeProgress não perde estrelas nem conquistas', () => {
  const local = { ...emptyProgress(), xp: 200, stars: { phishing: 3 }, achievements: ['a'], updatedAt: '2026-10-20T10:00:00Z' };
  const remote = { ...emptyProgress(), xp: 150, stars: { phishing: 1, passwords: 2 }, achievements: ['b'], updatedAt: '2026-10-19T10:00:00Z' };
  const m = mergeProgress(local, remote);
  assert.equal(m.xp, 200);
  assert.deepEqual(m.stars, { phishing: 3, passwords: 2 });
  assert.deepEqual(m.achievements.sort(), ['a', 'b']);
  assert.equal(mergeProgress(local, null), local);
});

test('palavra-passe: 8+ caracteres com letras e números', () => {
  assert.ok(passwordError('abc'));
  assert.ok(passwordError('abcdefgh'));
  assert.equal(passwordError('abcdefg1'), null);
});

function memoryStorage() {
  const data = new Map();
  return {
    getItem: async (k) => (data.has(k) ? data.get(k) : null),
    setItem: async (k, v) => { data.set(k, v); },
    removeItem: async (k) => { data.delete(k); },
    dump: () => [...data.values()].join(''),
  };
}

test('contas locais: registo, código, entrar e sem palavra-passe em claro', async () => {
  const storage = memoryStorage();
  const auth = createLocalAuth(storage, { makeId: () => 'u1' });
  await auth.signUp({ email: 'Ana@Exemplo.pt', password: 'gato-azul-42', metadata: { name: 'Ana' } });
  await assert.rejects(auth.signIn({ email: 'ana@exemplo.pt', password: 'gato-azul-42' }), { code: 'email_not_confirmed' });
  await assert.rejects(auth.verifyEmailCode({ email: 'ana@exemplo.pt', code: '000000' }), { code: 'otp_expired' });
  await auth.verifyEmailCode({ email: 'ana@exemplo.pt', code: DEV_CODE });
  await auth.signOut();
  await assert.rejects(auth.signIn({ email: 'ana@exemplo.pt', password: 'errada-123' }), { code: 'invalid_credentials' });
  await auth.signIn({ email: 'ana@exemplo.pt', password: 'gato-azul-42' });
  const session = await auth.getSession();
  assert.equal(session.user.id, 'u1');
  assert.equal(session.user.metadata.name, 'Ana');
  assert.ok(!storage.dump().includes('gato-azul-42'), 'a palavra-passe não pode ficar guardada em claro');
});
