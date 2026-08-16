let contactBound = false;

function initContact(){
  const form = document.querySelector(".contact-form");
  if(!form || form.dataset.bound === "true") return;
  form.dataset.bound = "true";

  form.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("contact-name")?.value.trim() || "";
    const email = document.getElementById("contact-email")?.value.trim() || "";
    const subject = document.getElementById("contact-subject")?.value.trim() || "Prime Archive contact";
    const message = document.getElementById("contact-message")?.value.trim() || "";

    if(!name || !email || !message){
      form.querySelector("[data-contact-message]")?.replaceChildren(document.createTextNode("Please complete the required fields."));
      return;
    }

    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const mailto = `mailto:vineethyakkati00756@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  });
}
