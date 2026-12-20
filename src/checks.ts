// Option checks shared by the plugins. Not part of the public API.

/** An environment condition, as in `withoutPermissions`' `when` option. */
export interface EnvCondition {
  env: string;
  equals?: string | string[];
}

/** Checks ML Kit model names and returns them without repeats. */
export function checkModels(models: unknown): string[] {
  if (!Array.isArray(models) || models.length === 0) {
    throw new Error('withMlkitDependencies: give at least one model in `models`');
  }
  for (const m of models) {
    if (typeof m !== 'string' || !/^[A-Za-z0-9_]+$/.test(m)) {
      throw new Error(`withMlkitDependencies: ${JSON.stringify(m)} is not a model name`);
    }
  }
  return [...new Set(models as string[])];
}

/** Gives a permission its full name: `CAMERA` becomes `android.permission.CAMERA`. */
export function fullName(permission: string): string {
  return permission.includes('.') ? permission : `android.permission.${permission}`;
}

/** Checks permission names and returns their full names without repeats. */
export function checkPermissions(permissions: unknown): string[] {
  if (!Array.isArray(permissions) || permissions.length === 0) {
    throw new Error('withoutPermissions: give at least one permission in `permissions`');
  }
  for (const p of permissions) {
    if (typeof p !== 'string' || !/^[A-Za-z_][\w.]*$/.test(p)) {
      throw new Error(`withoutPermissions: ${JSON.stringify(p)} is not a permission name`);
    }
  }
  return [...new Set((permissions as string[]).map(fullName))];
}

/** Whether the environment matches the condition. */
export function envMatches(when: EnvCondition, env: Record<string, string | undefined>): boolean {
  if (!when || typeof when.env !== 'string' || !when.env) {
    throw new Error('withoutPermissions: `when.env` must name an environment variable');
  }
  const value = env[when.env];
  if (when.equals === undefined) return value !== undefined && value !== '';
  const allowed = Array.isArray(when.equals) ? when.equals : [when.equals];
  return value !== undefined && allowed.includes(value);
}
