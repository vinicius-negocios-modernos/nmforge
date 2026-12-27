/**
 * `nmforge validate` — roda validator em todas as skills do projeto.
 */

import chalk from 'chalk';
import { discoverSkills, findRule, loadSkill, runValidation } from '@nmforge/validator';
import { PROFILES } from '@nmforge/validator';
import type { Profile, ValidationResult } from '@nmforge/validator';

export interface ValidateOptions {
  cwd?: string;
  strict?: boolean;
  skill?: string;
  rule?: string;
  json?: boolean;
  /** `nmforge` (padrão) ou `agentskills` (padrão aberto). */
  profile?: string;
}

export async function runValidateCommand(options: ValidateOptions = {}): Promise<number> {
  const cwd = options.cwd ?? process.cwd();
  if (options.profile !== undefined && !PROFILES.includes(options.profile as Profile)) {
    console.error(chalk.red(`Unknown profile "${options.profile}". Use: ${PROFILES.join(', ')}.`));
    return 2;
  }
  if (options.rule !== undefined && !findRule(options.rule)) {
    console.error(chalk.red(`Unknown rule "${options.rule}".`));
    return 2;
  }
  const skillRoots = await discoverSkills(cwd);

  const filtered = options.skill
    ? skillRoots.filter((p) => p.endsWith(`/${options.skill}`) || p.endsWith(`\\${options.skill}`))
    : skillRoots;

  // Nada conferido não é aprovação: um caminho errado no CI precisa reprovar.
  if (filtered.length === 0) {
    const target = options.skill ? `No skill named "${options.skill}"` : 'No skills found';
    const error = `${target} under ${cwd}`;
    if (!options.json) {
      console.error(chalk.red(error));
    } else {
      console.log(JSON.stringify({ skills: [], passed: false, error }));
    }
    return 1;
  }

  const validatorOptions: { strict?: boolean; ruleIds?: string[]; profile?: Profile } = {};
  if (options.profile !== undefined) validatorOptions.profile = options.profile as Profile;
  if (options.strict !== undefined) validatorOptions.strict = options.strict;
  if (options.rule !== undefined) validatorOptions.ruleIds = [options.rule];

  const results: ValidationResult[] = [];
  for (const root of filtered) {
    const ctx = await loadSkill(root);
    results.push(runValidation(ctx, validatorOptions));
  }

  const allPassed = results.every((r) => r.passed);

  if (options.json) {
    console.log(JSON.stringify({ skills: results, passed: allPassed }, null, 2));
  } else {
    printHumanResults(results);
  }

  return allPassed ? 0 : 1;
}

function printHumanResults(results: ValidationResult[]): void {
  for (const r of results) {
    if (r.passed && r.violations.length === 0) {
      console.log(`${chalk.green('[✓]')} ${r.skill.padEnd(30)} OK`);
      continue;
    }
    const fails = r.violations.filter((v) => v.severity === 'fail').length;
    const warns = r.violations.filter((v) => v.severity === 'warn').length;
    const summary = [
      fails > 0 ? chalk.red(`${fails} fail`) : null,
      warns > 0 ? chalk.yellow(`${warns} warn`) : null,
    ]
      .filter(Boolean)
      .join(', ');
    const icon = fails > 0 ? chalk.red('[✗]') : chalk.yellow('[!]');
    console.log(`${icon} ${r.skill.padEnd(30)} ${summary}`);
    for (const v of r.violations) {
      const sevIcon = v.severity === 'fail' ? chalk.red(v.severity) : chalk.yellow(v.severity);
      console.log(`    ${chalk.gray(v.ruleId)}  ${sevIcon}: ${v.message}`);
    }
  }

  const totalFails = results.flatMap((r) =>
    r.violations.filter((v) => v.severity === 'fail')
  ).length;
  const totalWarns = results.flatMap((r) =>
    r.violations.filter((v) => v.severity === 'warn')
  ).length;
  const okCount = results.filter((r) => r.passed && r.violations.length === 0).length;

  console.log('');
  console.log(
    `Summary: ${chalk.green(`${okCount} OK`)}, ${chalk.yellow(`${totalWarns} warns`)}, ${chalk.red(`${totalFails} fails`)}.`
  );
  console.log(`Build: ${totalFails === 0 ? chalk.green('PASS') : chalk.red('FAIL')}.`);
}
