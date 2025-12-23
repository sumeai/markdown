
import pako from 'pako';

/**
 * Encodes a string for Kroki (Deflate + Base64 safe)
 */
export function encodeKroki(text: string): string {
  const data = new TextEncoder().encode(text);
  const compressed = pako.deflate(data, { level: 9 });
  
  // Convert to base64url-safe
  return btoa(String.fromCharCode(...compressed))
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export function getPlantUMLUrl(code: string): string {
  const encoded = encodeKroki(code);
  return `https://kroki.io/plantuml/svg/${encoded}`;
}

export function getMermaidUrl(code: string): string {
  const encoded = encodeKroki(code);
  return `https://kroki.io/mermaid/svg/${encoded}`;
}
