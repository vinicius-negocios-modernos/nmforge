# @nmforge/core

CLI principal do NMforge — `nmforge install`, `validate`, `doctor`, `skill create`.

## Instalação

```bash
npm install --save-dev @nmforge/core
npx nmforge validate --profile agentskills
```

## Comandos

| Comando | O que faz |
|---|---|
| `nmforge install` | Esboço: só imprime instruções |
| `nmforge validate [--strict] [--skill <name>] [--rule <id>] [--json] [--profile <nome>]` | Confere as skills (16 regras em dois perfis) |
| `nmforge doctor [--verbose]` | Audita projeto: marcadores NMforge, settings, prompt cache 1h |
| `nmforge skill create <name> [--module <name>]` | Scaffold de nova skill (SKILL.md + checklist + steps-c/e/v) |

## Exit codes

- `0` — passou
- `1` — validação falhou ou nenhuma skill foi encontrada (`validate`)
- `2` — perfil ou regra desconhecida (`validate`)

## License

MIT © Vinicius Caetano
