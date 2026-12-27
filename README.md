# nmforge

Validador de skills de código aberto. Lê cada `SKILL.md` do projeto, aplica 16 regras de formato e de higiene do texto e devolve o resultado no terminal ou em JSON. Roda local e no CI, sem rede e sem chamar modelo.

**Estado:** alpha (`0.3.0-alpha.0`). Os comandos podem mudar antes da 1.0. Licença MIT.

```
$ npx nmforge validate --profile agentskills

[✓] buscar-leads                   OK
[✓] qualificar-lead                OK
[!] minha-skill                    1 warn
    R-OP47-02  warn: SKILL.md is 234 lines (limit: 200).

Summary: 2 OK, 1 warns, 0 fails.
Build: PASS.
```

## Instalar

Requisito: Node 20 ou mais novo.

```bash
npm install --save-dev @nmforge/core
npx nmforge validate --profile agentskills
```

Passo a passo a partir do código: [`docs/tutorials/01-getting-started.md`](docs/tutorials/01-getting-started.md).

## Usar

```bash
nmforge validate                          # perfil nmforge (padrão)
nmforge validate --profile agentskills    # padrão aberto Agent Skills
nmforge validate --strict                 # avisos viram falha (para o CI)
nmforge validate --skill minha-skill      # só uma skill
nmforge validate --rule R-AS-02           # só uma regra
nmforge validate --json                   # saída para outra ferramenta ler
nmforge validate --cwd caminho/das/skills # outra pasta
```

Código de saída: `0` passou, `1` reprovou, há aviso com `--strict` ou nenhuma skill foi encontrada, `2` perfil ou regra desconhecida.

### Perfis

| Perfil | Para quê | O que exige |
|---|---|---|
| `agentskills` | Qualquer skill no padrão aberto [Agent Skills](https://agentskills.io): Claude Code, claude.ai, Agent SDK | `name` e `description` |
| `nmforge` (padrão) | Skills no formato próprio do nmforge | também `Use when:` na descrição, `allowed-tools` e `checklist.md` |

### Regras

| Grupo | Regras | O que conferem |
|---|---|---|
| Formato | `R-DET-01`, `R-DET-12` | `name` igual ao nome da pasta; cabeçalho YAML válido |
| Padrão aberto (perfil `agentskills`) | `R-AS-01` a `R-AS-03` | formato do `name`, sem as palavras reservadas `claude` e `anthropic`; `description` de 10 a 1.024 caracteres, sem tags XML; `allowed-tools` opcional com nomes conhecidos |
| Formato nmforge (perfil `nmforge`) | `R-DET-02`, `R-DET-03`, `R-DET-10` | `Use when:` na descrição; `allowed-tools` presente e válido; `checklist.md` presente |
| Higiene do texto | `R-OP47-01` a `R-OP47-08` | até 5 `CRITICAL:`; `SKILL.md` com até 200 linhas; leituras em sequência sem paralelismo; frases proibidas; corpo dentro do `token_budget` declarado; até 5 `MUST`; abertura com até 30 linhas |

Detalhe de cada regra, com exemplo de violação e de correção: [`docs/reference/validator-rules.md`](docs/reference/validator-rules.md).

O prefixo `R-OP47` vem do modelo em uso quando as regras foram escritas. Elas são checagens fixas de texto e não chamam modelo.

## O que não faz

- Não mede se a skill dá bom resultado: não roda a skill nem compara respostas.
- Não é auditoria de segurança: não procura injeção de instruções nem código malicioso.
- Não empacota nem publica skills.

## O que mais vem no repositório

| Pacote | O que é | Estado |
|---|---|---|
| `@nmforge/core` | A linha de comando `nmforge`: `validate`, `doctor`, `skill create` e `install` | `validate` é a parte madura; `install` é um esboço que só imprime instruções |
| `@nmforge/validator` | As regras e o executor, para usar como biblioteca | em uso pelo CLI |
| `@nmforge/hooks` | Hooks de `SessionStart` e de antes de uma skill, para o Claude Code | experimental |
| `@nmforge/customize-resolver` | Personalização de skills por arquivos TOML em camadas, sem editar o original | experimental |

Há também 5 skills de apoio em `skills/` (`nmforge-help`, `nmforge-validate`, `nmforge-doctor`, `nmforge-customize`, `nmforge-skill-create`).

## Documentação

Em português, na pasta `docs/`:

- [Tutoriais](docs/tutorials/): primeiros passos e a sua primeira skill.
- [Como fazer](docs/how-to/): personalizar sem copiar o original, entre outros.
- [Referência](docs/reference/): linha de comando, cabeçalho, regras e hooks.
- [Explicações](docs/explanation/): os motivos das escolhas.

## Desenvolver

```bash
git clone https://github.com/vinicius-negocios-modernos/nmforge.git
cd nmforge
pnpm install --frozen-lockfile
pnpm build && pnpm test
node packages/cli/bin/nmforge.js validate
```

Monorepo com pnpm, TypeScript e Vitest. O CI roda em Ubuntu e macOS, com Node 20 e 22. São 147 testes.

Contribuições: [`CONTRIBUTING.md`](CONTRIBUTING.md) e [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md). Histórico: [`CHANGELOG.md`](CHANGELOG.md).

## Licença

[MIT](LICENSE) © 2026 Vinicius Caetano e Negócios Modernos.
