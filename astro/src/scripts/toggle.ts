// Show/hide for anything: a button with data-toggle="some-id" opens and closes the element
// with that id. One listener on the document, so it keeps working across page changes.
document.addEventListener("click", event => {
  const button = (event.target as Element).closest<HTMLElement>("[data-toggle]");
  if (!button) return;
  const target = document.getElementById(button.dataset.toggle!);
  if (!target) return;
  target.hidden = !target.hidden;
  button.setAttribute("aria-expanded", String(!target.hidden));
});
