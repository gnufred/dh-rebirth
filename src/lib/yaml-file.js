import { parseDocument, stringify } from 'yaml';

export const maxYamlBytes = 1024 * 1024;
export const isYamlFile = (name) => /\.ya?ml$/iu.test(name);

export function readYaml(text) {
  if (text.length > maxYamlBytes) throw new Error('YAML file is too large');
  const document = parseDocument(text, { schema: 'core' });
  if (document.errors.length || document.warnings.length) throw new Error('Invalid YAML');
  return document.toJS({ maxAliasCount: 0 });
}

export const writeYaml = (value) => stringify(value, { lineWidth: 0 });

// Undefined asks the caller to offer a fallback. Null is a dismissed picker.
export async function pickYamlFile(suggestedName, description, id) {
  if (typeof window.showSaveFilePicker !== 'function') return;
  try {
    return await window.showSaveFilePicker({
      id, suggestedName,
      types: [{ description, accept: { 'application/yaml': ['.yaml', '.yml'] } }],
      excludeAcceptAllOption: true,
    });
  } catch (error) {
    if (error.name === 'AbortError') return null;
    if (error.name !== 'SecurityError') throw error;
  }
}

export async function writePickedYaml(file, yaml) {
  const stream = await file.createWritable();
  try {
    await stream.write(yaml);
    await stream.close();
  } catch (error) {
    await stream.abort().catch(() => {});
    throw error;
  }
}

export function downloadYaml(filename, yaml) {
  const url = URL.createObjectURL(new Blob([yaml], { type: 'application/yaml' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
