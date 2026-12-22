// Footer year stays current even if the site has not been rebuilt this year.
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Menus ----------
const menuButton = document.querySelector(".menu-button");
const subButton = document.querySelector(".sub-button");
const subItem = subButton.parentElement;
const mouseDesktop = matchMedia("(min-width: 861px) and (hover: hover)");
const isOpen = (button) => button.getAttribute("aria-expanded") === "true";
const setOpen = (button, open) => button.setAttribute("aria-expanded", String(open));

menuButton.addEventListener("click", () => setOpen(menuButton, !isOpen(menuButton)));
subButton.addEventListener("click", (event) => {
  // On desktop a mouse has already opened the menu by hovering, so a click must not close it.
  const mouseClick = event.detail > 0 && mouseDesktop.matches;
  setOpen(subButton, mouseClick || !isOpen(subButton));
});
subItem.addEventListener("mouseenter", () => mouseDesktop.matches && setOpen(subButton, true));
subItem.addEventListener("mouseleave", () => mouseDesktop.matches && setOpen(subButton, false));
subItem.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !subItem.contains(event.relatedTarget)) setOpen(subButton, false);
});
document.addEventListener("click", (event) => {
  if (!subItem.contains(event.target)) setOpen(subButton, false);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (isOpen(subButton)) {
    if (subItem.contains(document.activeElement)) subButton.focus();
    setOpen(subButton, false);
  } else if (isOpen(menuButton)) {
    setOpen(menuButton, false);
    menuButton.focus();
  }
});
