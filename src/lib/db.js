// Capa de datos local: lee las plantillas predeterminadas desde src/data/templates.json
// (versionadas en GitHub) y guarda ediciones locales opcionales en localStorage.

import defaultTemplates from '../data/templates.json'

const STORAGE_KEY = 'mensajes_uber_templates_v1'

function clone(data) {
  return JSON.parse(JSON.stringify(data))
}

function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function writeLocal(templates) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(templates))
}

export function hasLocalChanges() {
  return readLocal() !== null
}

export async function resetToDefaults() {
  localStorage.removeItem(STORAGE_KEY)
  return clone(defaultTemplates)
}

export async function listTemplates() {
  return readLocal() ?? clone(defaultTemplates)
}

export async function getTemplate(id) {
  const templates = await listTemplates()
  return templates.find((t) => t.id === id) || null
}

export async function saveTemplate(template) {
  const templates = await listTemplates()
  const id =
    template.id ||
    (crypto.randomUUID && crypto.randomUUID()) ||
    `tpl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

  const saved = {
    id,
    name: template.name || '',
    greeting: template.greeting || '',
    fields: template.fields || [],
    fragments: template.fragments || [],
  }

  const idx = templates.findIndex((t) => t.id === id)
  if (idx >= 0) {
    templates[idx] = saved
  } else {
    templates.push(saved)
  }

  writeLocal(templates)
  return saved
}

export async function deleteTemplate(id) {
  const templates = await listTemplates()
  writeLocal(templates.filter((t) => t.id !== id))
}

export function emptyTemplate() {
  return {
    id: '',
    name: '',
    greeting: 'Hola.',
    fields: [],
    fragments: [],
  }
}
