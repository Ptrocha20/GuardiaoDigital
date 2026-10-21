/* ============================================================
   Progressão: XP, níveis, estrelas, streak e conquistas.
   JS puro (sem React nem armazenamento), para correr nos testes em Node.
   O estado guarda-se por conta em ProgressContext.js.
   ============================================================ */

export const SECTOR_ORDER = ['phishing', 'passwords', 'malware', 'networks', 'backup'];

export const RANKS = ['Recruta', 'Analista', 'Sentinela', 'Guardião', 'Especialista', 'Mestre Cyber', 'Lenda'];

export const emptyProgress = () => ({
  version: 1,
  xp: 0,
  stars: {},            // { phishing: 3, passwords: 1, ... } — o melhor resultado no quiz
  best: { firewall: 0, phishing: 0 },
  streak: { count: 0, lastDay: null },
  lastSpinDay: null,
  achievements: [],     // ids desbloqueados, pela ordem em que foram ganhos
  stats: { games: 0, answered: 0, correct: 0 },
  updatedAt: null,
});

/* XP total para chegar ao nível L: 0, 100, 300, 600, 1000, ... (50·L·(L−1)). */
export const xpForLevel = (level) => 50 * level * (level - 1);

export function levelInfo(xp) {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  const floor = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return {
    level,
    rank: RANKS[Math.min(Math.floor((level - 1) / 2), RANKS.length - 1)],
    into: xp - floor,
    needed: next - floor,
    progress: (xp - floor) / (next - floor),
  };
}

/** 3 estrelas = tudo certo, 2 = 75 % ou mais, 1 = 50 % ou mais. */
export function starsFor(correct, total) {
  const ratio = total ? correct / total : 0;
  if (ratio === 1) return 3;
  if (ratio >= 0.75) return 2;
  if (ratio >= 0.5) return 1;
  return 0;
}

/** Um setor abre quando o anterior tem pelo menos 1 estrela. */
export function isUnlocked(progress, sectorId) {
  const i = SECTOR_ORDER.indexOf(sectorId);
  if (i <= 0) return true;
  return (progress.stars[SECTOR_ORDER[i - 1]] || 0) >= 1;
}

export const totalStars = (progress) => SECTOR_ORDER.reduce((sum, id) => sum + (progress.stars[id] || 0), 0);

/** Dia local no formato AAAA-MM-DD (o streak conta dias do calendário de quem joga). */
export function dayKey(date = new Date()) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

function previousDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d - 1));
}

export function nextStreak(streak, today) {
  if (streak.lastDay === today) return streak;
  if (streak.lastDay && streak.lastDay === previousDay(today)) return { count: streak.count + 1, lastDay: today };
  return { count: 1, lastDay: today };
}

/** O streak "vivo" para mostrar: se falhou ontem, já está a zero. */
export function currentStreak(streak, today = dayKey()) {
  if (!streak.lastDay) return 0;
  return streak.lastDay === today || streak.lastDay === previousDay(today) ? streak.count : 0;
}

export const ACHIEVEMENTS = [
  { id: 'first_game', title: 'Primeiro login', desc: 'Termina o primeiro jogo', icon: 'zap' },
  { id: 'perfect_quiz', title: 'Sem falhas', desc: 'Acerta todas as perguntas de um quiz', icon: 'target' },
  { id: 'streak_3', title: 'Em chamas', desc: 'Joga 3 dias seguidos', icon: 'flame' },
  { id: 'streak_7', title: 'Imparável', desc: 'Joga 7 dias seguidos', icon: 'flame' },
  { id: 'firewall_150', title: 'Muralha de fogo', desc: 'Faz 150 pontos na Firewall', icon: 'shield' },
  { id: 'eagle_eye', title: 'Olho de águia', desc: 'Acerta todas as mensagens na Caça ao Phishing', icon: 'eye' },
  { id: 'all_sectors', title: 'Rede protegida', desc: 'Ganha estrelas nos 5 setores', icon: 'globe' },
  { id: 'all_stars', title: 'Guardião supremo', desc: 'Consegue as 15 estrelas', icon: 'crown' },
  { id: 'level_5', title: 'Especialista', desc: 'Chega ao nível 5', icon: 'trophy' },
];

export const achievementById = (id) => ACHIEVEMENTS.find((a) => a.id === id);

function earnedAchievements(p, result) {
  const earned = [];
  const check = (id, condition) => { if (condition && !p.achievements.includes(id)) earned.push(id); };
  check('first_game', p.stats.games >= 1);
  check('perfect_quiz', result.game === 'quiz' && result.correct === result.total);
  check('streak_3', p.streak.count >= 3);
  check('streak_7', p.streak.count >= 7);
  check('firewall_150', p.best.firewall >= 150);
  check('eagle_eye', result.game === 'phishing' && result.correct === result.total);
  check('all_sectors', SECTOR_ORDER.every((id) => (p.stars[id] || 0) >= 1));
  check('all_stars', totalStars(p) === SECTOR_ORDER.length * 3);
  check('level_5', levelInfo(p.xp).level >= 5);
  return earned;
}

/* XP de cada jogo. Dobra quando o quiz vem da roleta do dia. Terminar dá
   sempre um mínimo: quem falhou é quem mais precisa de voltar a jogar. */
const MIN_XP = 5;

export function xpFor(result) {
  let xp = 0;
  if (result.game === 'quiz') {
    xp = result.correct * 10 + (result.speedBonus || 0) + (result.correct === result.total ? 25 : 0);
  } else if (result.game === 'firewall') {
    xp = Math.round(result.score / 2);
  } else if (result.game === 'phishing') {
    xp = result.correct * 15 + (result.correct === result.total ? 25 : 0);
  }
  xp = Math.max(xp, MIN_XP);
  return result.doubleXp ? xp * 2 : xp;
}

/**
 * Aplica o resultado de um jogo. Devolve o progresso novo e o que mudou,
 * para o ecrã de resultado mostrar (XP, estrelas, subida de nível, conquistas).
 *
 * result = { game: 'quiz'|'firewall'|'phishing', sectorId?, correct, total, score?, speedBonus?, doubleXp? }
 */
export function applyResult(progress, result, now = new Date()) {
  const today = dayKey(now);
  const xpGained = xpFor(result);
  const before = levelInfo(progress.xp);

  const p = {
    ...progress,
    xp: progress.xp + xpGained,
    stars: { ...progress.stars },
    best: { ...progress.best },
    streak: nextStreak(progress.streak, today),
    stats: {
      games: progress.stats.games + 1,
      answered: progress.stats.answered + (result.total || 0),
      correct: progress.stats.correct + (result.correct || 0),
    },
    updatedAt: now.toISOString(),
  };

  let stars = null;
  let newStarRecord = false;
  if (result.game === 'quiz' && result.sectorId) {
    stars = starsFor(result.correct, result.total);
    if (stars > (p.stars[result.sectorId] || 0)) {
      p.stars[result.sectorId] = stars;
      newStarRecord = true;
    }
  }
  if (result.game === 'firewall' && result.score > p.best.firewall) p.best.firewall = result.score;
  if (result.game === 'phishing' && result.correct > p.best.phishing) p.best.phishing = result.correct;
  if (result.doubleXp) p.lastSpinDay = today;

  const newAchievements = earnedAchievements(p, result);
  p.achievements = [...p.achievements, ...newAchievements];
  const after = levelInfo(p.xp);

  return {
    progress: p,
    summary: {
      xpGained,
      stars,
      newStarRecord,
      levelUp: after.level > before.level ? after.level : null,
      newAchievements,
    },
  };
}

/** Junta o progresso do telemóvel com o da nuvem: fica o mais recente, sem perder conquistas nem estrelas. */
export function mergeProgress(local, remote) {
  if (!remote) return local;
  if (!local || !local.updatedAt) return { ...emptyProgress(), ...remote };
  const newer = (remote.updatedAt || '') > local.updatedAt ? remote : local;
  const stars = { ...local.stars };
  for (const [id, n] of Object.entries(remote.stars || {})) stars[id] = Math.max(stars[id] || 0, n);
  return {
    ...emptyProgress(),
    ...newer,
    xp: Math.max(local.xp, remote.xp || 0),
    stars,
    best: {
      firewall: Math.max(local.best.firewall, remote.best?.firewall || 0),
      phishing: Math.max(local.best.phishing, remote.best?.phishing || 0),
    },
    achievements: [...new Set([...(local.achievements || []), ...(remote.achievements || [])])],
  };
}
