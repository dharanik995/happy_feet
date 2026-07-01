/* Happy Feet Contact Form */

const SCHOOL_PHONE = "";

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzUdG3jhcRbmRFU25YINR-L8nCbvGm7mfv6ApIK0BpMDLJJfFlqD9oDl0RqOXFoDjEF/exec";

document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("contactForm");
  if (!form) return;

  configureContactLinks();

  const submitButton = form.querySelector(".form-submit");
  const submitLabel = form.querySelector(".submit-label");
  const submitLoading = form.querySelector(".submit-loading");
  const status = document.getElementById("formStatus");

  const fields = [
    "parentName",
    "childName",
    "dob",
    "mobile",
    "email",
    "program",
    "message"
  ];

  const messages = {
    parentName: "Please enter the parent name.",
    childName: "Please enter the child's name.",
    dob: "Please enter the child’s date of birth.",
    mobile: "Please enter a valid mobile number.",
    email: "Please enter a valid email address.",
    program: "Please select a program.",
    message: "Please enter your message."
  };

  function configureContactLinks() {

    const digits = SCHOOL_PHONE.replace(/\D/g, "");

    if (!digits) return;

    document.querySelectorAll(".contact-phone-link").forEach(link => {
      link.href = `tel:+${digits}`;
      link.removeAttribute("aria-disabled");

      if (link.classList.contains("contact-phone-text")) {
        link.textContent = SCHOOL_PHONE;
      }
    });

    document.querySelectorAll(".contact-whatsapp-link").forEach(link => {

      const text = encodeURIComponent(
        "Hello Happy Feet, I would like to know more about admissions."
      );

      link.href = `https://wa.me/${digits}?text=${text}`;

      link.removeAttribute("aria-disabled");

    });

  }

  function setError(input, message = "") {

    if (!input) return;

    input.setAttribute("aria-invalid", message ? "true" : "false");

    const error = document.getElementById(input.id + "Error");

    if (error) {
      error.textContent = message;
    }

  }

  function validPhone(value) {
    const cleaned = value.replace(/[\s()-]/g, "");
    return /^\+?\d{7,15}$/.test(cleaned);
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validateField(input) {

    if (!input) return true;

    const value = input.value.trim();

    let error = "";

    if (input.required && value === "") {
      error = messages[input.id];
    }

    if (input.id === "mobile" && value && !validPhone(value)) {
      error = messages.mobile;
    }

    if (input.id === "email" && value && !validEmail(value)) {
      error = messages.email;
    }

    if (input.id === "dob" && value) {
      const selectedDate = new Date(value + 'T00:00');
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate > today) {
        error = "Please select a valid date of birth.";
      }
    }

    setError(input, error);

    return error === "";

  }

  fields.forEach(id => {

    const input = document.getElementById(id);

    if (!input) return;

    if (id === 'dob') {
      input.max = new Date().toISOString().split('T')[0];
    }

    input.addEventListener("blur", () => validateField(input));

    input.addEventListener("input", () => {

      if (input.getAttribute("aria-invalid") === "true") {
        validateField(input);
      }

      status.className = "form-status";
      status.textContent = "";

    });

  });

  function setLoading(loading) {

    submitButton.disabled = loading;

    submitLabel.hidden = loading;

    submitLoading.hidden = !loading;

  }

  form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const valid = fields.every(id =>
      validateField(document.getElementById(id))
    );

    if (!valid) {

      status.className = "form-status error";
      status.textContent =
        "Please correct the highlighted fields.";

      return;

    }

    setLoading(true);

    status.className = "form-status";
    status.textContent = "";

    const payload = {
      ...Object.fromEntries(new FormData(form).entries()),
      submittedAt: new Date().toISOString()
    };

    try {

      const formData = new FormData();

      Object.entries(payload).forEach(([key, value]) => {
        formData.append(key, value);
      });

      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        body: formData,
        mode: "no-cors"
      });

      form.reset();

      fields.forEach(id => {
        setError(document.getElementById(id));
      });

      status.className = "form-status success";

      status.textContent =
        "Thank you! Your enquiry has been submitted successfully.";

    } catch (error) {

      console.error(error);

      status.className = "form-status error";

      status.textContent =
        "Unable to submit enquiry. Please try again.";

    } finally {

      setLoading(false);

      status.focus();

    }

  });

});