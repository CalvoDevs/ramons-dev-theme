import { copyToClipboard, type ExtensionAPI } from '@earendil-works/pi-coding-agent';
import { MouseRegion, truncateToWidth } from '@earendil-works/pi-tui';
import { install } from './core.mjs';

export function createCopyCommands(pi: ExtensionAPI) {
  return install(pi, { copyToClipboard, MouseRegion, truncateToWidth });
}
