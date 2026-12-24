import { type RefObject, useEffect, useRef } from "react"

/** A full-screen view behaves like a place: the browser's Back closes it, and the page behind does not scroll. */
export function useOverlay(dialog: RefObject<HTMLDialogElement | null>, onClose: () => void) {
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    const modal = dialog.current
    const opener = document.activeElement as HTMLElement | null
    let entered = false
    const enter = window.setTimeout(() => {
      entered = true
      history.pushState({ ...history.state, overlay: true }, "")
      window.addEventListener("popstate", leave)
    })
    function leave() {
      entered = false
      close.current()
      // The browser's own step back drops the focus: give it back to what opened the view.
      window.setTimeout(() => { if (document.activeElement === document.body) opener?.focus({ preventScroll: true }) }, 150)
    }
    const still = (event: Event) => event.preventDefault()
    modal?.addEventListener("wheel", still, { passive: false })
    return () => {
      window.clearTimeout(enter)
      window.removeEventListener("popstate", leave)
      modal?.removeEventListener("wheel", still)
      if (entered && history.state?.overlay) history.back()
    }
  }, [dialog])
}
