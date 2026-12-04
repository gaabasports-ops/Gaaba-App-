import { z } from 'zod';
import type { FieldDef } from './resources';

const toNumber = (v: unknown) => (v === '' || v === null || v === undefined ? null : v);
const toBool = (v: unknown) => v === true || v === 1 || v === '1' || v === 'true';

/** Builds a Zod schema from a resource's field definitions. */
export function buildSchema(fields: FieldDef[], partial: boolean) {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const f of fields) {
    let schema: z.ZodTypeAny;
    switch (f.type) {
      case 'number': {
        const base = z.coerce.number().min(f.min ?? -1e9).max(f.max ?? 1e9);
        schema = f.required ? base : z.preprocess(toNumber, base.nullable());
        break;
      }
      case 'boolean':
        schema = z.preprocess(toBool, z.boolean());
        break;
      case 'email':
        schema = z.string().trim().email('Enter a valid email address').max(160);
        break;
      case 'url':
        schema = z
          .string()
          .trim()
          .max(500)
          .refine((v) => v === '' || v.startsWith('/') || /^https?:\/\//i.test(v), 'Enter a link starting with / or https://');
        break;
      case 'select': {
        const base = z
          .union([z.string().max(120), z.number(), z.null()])
          .transform((v) => (typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : v === '' ? null : v));
        schema = f.required
          ? base.refine((v) => v !== null, { message: `Choose a value for ${f.label.toLowerCase()}` })
          : base;
        break;
      }
      case 'image':
      case 'file':
        schema = z.string().trim().max(500);
        break;
      case 'images':
        schema = z.array(z.string().trim().max(500)).max(20);
        break;
      case 'tags':
        schema = z.array(z.string().trim().min(1).max(60)).max(40);
        break;
      case 'colors':
        schema = z
          .array(
            z.object({
              name: z.string().trim().min(1).max(40),
              hex: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex colour such as #E10600'),
            }),
          )
          .max(20);
        break;
      case 'specs':
        schema = z
          .array(z.object({ label: z.string().trim().max(60), value: z.string().trim().max(240) }))
          .max(30);
        break;
      case 'bundleItems':
        schema = z
          .array(
            z.object({
              product_id: z.coerce.number().int().positive(),
              quantity: z.coerce.number().int().min(1).max(99),
            }),
          )
          .max(30);
        break;
      case 'password':
        schema = z.string().max(128).refine((v) => v === '' || v.length >= 8, 'Password must be at least 8 characters');
        break;
      case 'date':
        schema = z.string().trim().max(40);
        break;
      default:
        schema = z.string().max(f.type === 'textarea' || f.type === 'richtext' ? 60000 : 400);
    }

    if (!f.required && f.type !== 'number' && f.type !== 'boolean') schema = schema.optional().nullable();
    shape[f.name] = schema;
  }

  const object = z.object(shape).strip();
  return partial ? object.partial() : object;
}

/** Converts validated form values into database column values. */
export function serialize(fields: FieldDef[], data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    if (!(f.name in data) || data[f.name] === undefined) continue;
    let value = data[f.name];
    switch (f.type) {
      case 'boolean':
        value = value ? 1 : 0;
        break;
      case 'images':
      case 'tags':
      case 'colors':
      case 'specs':
      case 'bundleItems':
        value = JSON.stringify(value ?? []);
        break;
      case 'number':
        value = value === null ? null : Number(value);
        break;
      case 'select':
        // "No selection" must stay NULL: relation columns (category_id, product_id) are
        // foreign keys, and an empty string would fail the foreign-key check.
        value = value === null || value === '' ? null : value;
        break;
      default:
        value = value === null ? '' : value;
    }
    out[f.name] = value;
  }
  return out;
}

/** Converts a database row back into form values. */
export function deserialize(fields: FieldDef[], row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    if (!(f.name in row)) continue;
    let value = row[f.name];
    if (f.type === 'boolean') value = Boolean(Number(value));
    if (['images', 'tags', 'colors', 'specs', 'bundleItems'].includes(f.type) && typeof value === 'string') {
      try {
        value = JSON.parse(value);
      } catch {
        value = [];
      }
    }
    if (f.type === 'date' && typeof value === 'string') value = value.slice(0, 10);
    out[f.name] = value;
  }
  return out;
}
