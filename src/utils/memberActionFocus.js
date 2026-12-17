/** Restore focus after a focused, explicitly activated member control disappears.
 * Scope the fallback to the same activity or composer; never intercept an
 * intentional focus move, background update, or an unfocused programmatic click.
 */
export function recoverMemberActionFocus(event) {
  const button=event.target.closest?.("button");
  if(!button || button.ownerDocument.activeElement!==button)return;
  const scope=button.closest(".af-world-game,.af-member-practice,.aac-board-screen");
  if(!scope)return;
  const document=button.ownerDocument;
  const window=document.defaultView;
  const available=element=>element?.isConnected&&!element.disabled&&
    element.getAttribute("aria-disabled")!=="true"&&element.getClientRects().length>0&&
    window.getComputedStyle(element).visibility!=="hidden";
  window.requestAnimationFrame(()=>{
    if(!scope.isConnected || available(button))return;
    const active=document.activeElement;
    if(active!==button && active!==document.body && active!==document.documentElement)return;
    const candidates=[...scope.querySelectorAll("[data-focus-recovery-target],button")];
    const target=candidates.find(e=>e.hasAttribute("data-focus-recovery-target")&&available(e))
      ??candidates.find(e=>available(e));
    target?.focus();
  });
}
