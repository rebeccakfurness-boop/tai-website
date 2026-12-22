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

// ---------- Contact form ----------
const form = document.getElementById("contact-form");
if (form) {
  const loaded = Date.now();
  const status = form.querySelector(".form-status");
  const send = form.querySelector("button[type=submit]");
  form.noValidate = true;

  const showError = (input, text) => {
    document.getElementById(`${input.name}-error`).textContent = text;
    if (text) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  };
  const check = (input) => {
    const label = form.querySelector(`label[for="${input.id}"]`).textContent;
    let text = "";
    if (input.required && !input.value.trim()) text = `${label} is required.`;
    else if (!input.checkValidity()) text = "Please enter a valid email address.";
    else if (input.name === "phone" && input.value.replace(/\D/g, "").length < 6) text = "Please enter a valid phone number.";
    showError(input, text);
    return !text;
  };
  const inputs = [...form.querySelectorAll(".field input, .field textarea")];
  for (const input of inputs) {
    input.addEventListener("input", () => input.hasAttribute("aria-invalid") && check(input));
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    status.classList.remove("failed");
    const invalid = inputs.filter((input) => !check(input));
    if (invalid.length) return invalid[0].focus();

    form.elements.elapsed.value = Date.now() - loaded;
    send.disabled = true;
    status.textContent = "Sending…";
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new URLSearchParams(new FormData(form)),
      });
      if (response.ok) return void (location.href = "/contact-us/thank-you/");
      const { errors = {}, message } = await response.json();
      for (const input of inputs) if (errors[input.name]) showError(input, errors[input.name]);
      status.textContent = message;
    } catch {
      status.textContent = "Sorry, your message could not be sent. Please email us instead.";
    }
    status.classList.add("failed");
    send.disabled = false;
  });
}
