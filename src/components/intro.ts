// Resolves once the loading screen has gone, so first-screen animations can start in view.
let finish = () => {}
export const introDone = new Promise<void>((r) => (finish = r))
export const finishIntro = () => finish()
