// Hook PreToolUse: bloquea commits, PRs o pushes que mencionen a Claude como coautor.
// Lo ejecuta Claude Code con node (ver .claude/settings.json). No necesita dependencias.
let data = '';
process.stdin.on('data', (c) => (data += c));
process.stdin.on('end', () => {
  let cmd = '';
  try {
    cmd = (JSON.parse(data).tool_input || {}).command || '';
  } catch {
    process.exit(0);
  }
  if (!/\bgit\b|\bgh\b/i.test(cmd)) process.exit(0);
  const prohibido = [
    /co-authored-by:\s*claude/i,
    /noreply@anthropic\.com/i,
    /generated with \[?claude/i,
    /claude\.(ai|com)\/(code|claude-code)/i,
    /🤖/,
  ];
  if (prohibido.some((re) => re.test(cmd))) {
    console.error(
      'Bloqueado: el mensaje menciona a Claude como coautor. Quita las líneas Co-Authored-By / "Generated with Claude Code" y vuelve a intentarlo. El único autor es Jhos.'
    );
    process.exit(2);
  }
  process.exit(0);
});
