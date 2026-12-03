/**
 * Two of the ways to the unlisted rain page: the Konami code typed on any page, and a line in the
 * console. Only interactive.ts imports this, so the bundler folds it into the page script. It
 * keeps the last ten keys in memory and does nothing with them but compare.
 */

const CODE = "arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a";

export function initEgg(): void {
  let typed: string[] = [];
  addEventListener("keydown", (event) => {
    // Autofill can send a key event with no key in it.
    typed = [...typed, String(event.key).toLowerCase()].slice(-10);
    if (typed.join() === CODE) location.assign("/matrix/");
  });
  console.log("Wake up... /humans.txt");
}
