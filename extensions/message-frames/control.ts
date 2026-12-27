import { UserMessageComponent, AssistantMessageComponent, ToolExecutionComponent, BashExecutionComponent, CustomMessageComponent, CompactionSummaryMessageComponent, BranchSummaryMessageComponent, SkillInvocationMessageComponent, InteractiveMode, copyToClipboard, type ExtensionContext } from '@earendil-works/pi-coding-agent';
import * as tui from '@earendil-works/pi-tui';
import { installFrames } from './frame.mjs';

export function startFrames(ctx: ExtensionContext) {
 // CustomEntryComponent is not exported. Use the host's own chat route to
 // capture its actual constructor without loading another package instance.
 let CustomEntryComponent: any;
 InteractiveMode.prototype.addCustomEntryToChat.call({
  session: {extensionRunner: {getEntryRenderer: () => () => new tui.Container()}},
  outputPad: 1, toolOutputExpanded: false,
  chatContainer: {addChild: (component: any) => { CustomEntryComponent = component.constructor; }},
 } as any, {customType: 'message-frames-probe'} as any);
 return installFrames([
  [UserMessageComponent, () => 'User', [91, 174, 230]],
  [AssistantMessageComponent, () => 'Assistant', [156, 136, 224]],
  [ToolExecutionComponent, (c: any) => c.toolName === 'bash' ? 'Bash (tool)' : `Tool: ${c.toolName}`, [215, 170, 91]],
  [BashExecutionComponent, () => 'Bash', [215, 170, 91]],
  [CustomMessageComponent, (c: any) => /agent/i.test(c.message?.customType ?? '') ? 'Subagent' : 'Custom', [104, 191, 156]],
  [CompactionSummaryMessageComponent, () => 'Compaction', [156, 136, 224]],
  [BranchSummaryMessageComponent, () => 'Branch', [156, 136, 224]],
  [SkillInvocationMessageComponent, () => 'Skill', [91, 174, 230]],
  [CustomEntryComponent, () => 'Custom entry', [104, 191, 156]],
 ], tui, (text: string) => {
  void copyToClipboard(text).then(
   () => ctx.ui.notify('Response copied', 'info'),
   (error: unknown) => ctx.ui.notify(`Copy failed: ${String(error)}`, 'error'),
  );
 });
}

// This is the slot used by the standalone extension. Read its lease; never remove it.
export function framesActive(): boolean {
 return Object.hasOwn(UserMessageComponent.prototype, Symbol.for('local.message-frames.render.v1'));
}
