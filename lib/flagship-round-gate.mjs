const string = value => typeof value === 'string' && value.trim().length > 0;
const validSha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);

export function critiqueBlockers(round, candidateSha, knownRegressions = new Set()) {
  const c = round?.critique;
  if (!c || !string(c.attack) || !string(c.reviewer) || !string(c.evidence)) {
    return ['Independent adversarial critique and evidence are required.'];
  }
  const issues = [];
  if (!string(round.author) || c.reviewer.trim().toLowerCase() === round.author.trim().toLowerCase()) {
    issues.push('The critic must be identified and cannot be the author.');
  }
  if (!validSha(candidateSha) || c.reviewedCandidate !== candidateSha) {
    issues.push('The critique must be tied to the exact candidate SHA.');
  }
  if (c.timing !== 'pre-edit' && c.timing !== 'retrospective') issues.push('Record whether the review occurred before the edit or retrospectively.');
  if (c.brandCheck !== 'none-observed' && c.brandCheck !== 'observed') issues.push('The critic must explicitly record the anti-pattern review.');
  if (c.brandCheck === 'observed') {
    if (!Array.isArray(c.regressions) || c.regressions.length === 0) issues.push('Observed anti-patterns must be registered.');
    else for (const entry of c.regressions) {
      if (!knownRegressions.has(entry?.id)) issues.push('Unknown anti-pattern ID: '+String(entry?.id)+'.');
      if (!string(entry?.example) || !string(entry?.prevention)) issues.push('An anti-pattern needs a concrete example and prevention check.');
      if (!c.todos?.some?.(todo => todo.regressionId === entry?.id)) issues.push('Every anti-pattern must be linked to one of the round’s to-dos.');
    }
  }
  const todos = c.todos;
  if (!Array.isArray(todos) || todos.length === 0) return [...issues, 'The critique must produce a nonempty to-do list.'];
  for (const [index,todo] of todos.entries()) {
    const name='To-do '+(index+1);
    if (!string(todo?.task)||!string(todo?.exitTest)) { issues.push(name+' needs an action and a falsifiable exit test.'); continue; }
    if (todo.status!=='done') issues.push(name+' is '+(['open','blocked'].includes(todo.status)?todo.status:'untracked')+'.');
    else if (!string(todo.proof)) issues.push(name+' needs an observed retest result.');
  }
  return issues;
}
