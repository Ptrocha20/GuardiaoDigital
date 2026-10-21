/* Testes do conteúdo: cada pergunta tem 4 opções distintas e a resposta certa é a marcada. */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildQuiz, MESSAGES, PACKETS, QUESTIONS, SECTORS } from '../src/data/content.js';

test('todos os setores têm pelo menos 6 perguntas bem formadas', () => {
  for (const s of SECTORS) {
    const list = QUESTIONS[s.id];
    assert.ok(list.length >= 6, s.id);
    for (const q of list) {
      assert.equal(q.wrong.length, 3, q.q);
      assert.equal(new Set([q.correct, ...q.wrong]).size, 4, `opções repetidas: ${q.q}`);
      assert.ok(q.explain, `sem explicação: ${q.q}`);
    }
  }
});

test('buildQuiz baralha e aponta para a resposta certa', () => {
  const positions = new Set();
  for (let run = 0; run < 20; run++) {
    for (const q of buildQuiz('phishing')) {
      assert.equal(q.options[q.answer], q.correct);
      positions.add(q.answer);
    }
  }
  assert.ok(positions.size > 1, 'a resposta certa não pode estar sempre no mesmo sítio');
});

test('Firewall e Caça ao Phishing têm os dois tipos', () => {
  assert.ok(PACKETS.some((p) => p.safe) && PACKETS.some((p) => !p.safe));
  assert.ok(MESSAGES.length >= 8);
  assert.ok(MESSAGES.some((m) => m.phishing) && MESSAGES.some((m) => !m.phishing));
});
