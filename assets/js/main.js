const path = window.location.pathname.replace(/index\.html$/, "");

document.querySelectorAll("[data-nav]").forEach((link) => {
  const href = link.getAttribute("href");
  if (!href) return;
  const normalized = new URL(href, window.location.origin).pathname.replace(/index\.html$/, "");
  if (normalized === path) {
    link.classList.add("active");
  }
});

document.querySelectorAll("[data-quiz]").forEach((quiz) => {
  const answer = quiz.dataset.answer;
  const feedback = quiz.querySelector(".quiz-feedback");

  quiz.querySelectorAll("button[data-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const choice = button.dataset.choice;
      quiz.querySelectorAll("button[data-choice]").forEach((item) => {
        item.classList.remove("correct", "incorrect");
      });

      if (choice === answer) {
        button.classList.add("correct");
        if (feedback) feedback.textContent = button.dataset.feedback || "Nice. That matches the core idea.";
      } else {
        button.classList.add("incorrect");
        if (feedback) feedback.textContent = button.dataset.feedback || "Close, but not quite. Re-check the intuition block above.";
      }
    });
  });
});

const yearTarget = document.querySelector("[data-year]");
if (yearTarget) yearTarget.textContent = new Date().getFullYear();
