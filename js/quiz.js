// quiz.js
// A reusable multiple-choice quiz.
// setupQuiz("quiz", QUESTIONS, "fund-quiz", 30) draws the quiz inside <div id="quiz">.
// Each question looks like: { question: "...", options: ["a", "b", "c", "d"], answer: 1, explanation: "..." }
// "answer" is the position of the correct option (0 = first option, 1 = second, ...).

function setupQuiz(containerId, questions, quizId, xpReward) {
    const container = document.querySelector("#" + containerId);
    if (!container) { return; }

    const passMark = Math.ceil(questions.length * 0.6);
    let current = 0;
    let score = 0;

    function showQuestion() {
        const q = questions[current];
        container.innerHTML = "";

        const progress = document.createElement("p");
        progress.className = "quiz-progress";
        progress.textContent = "Question " + (current + 1) + " of " + questions.length;
        container.appendChild(progress);

        const heading = document.createElement("h3");
        heading.className = "quiz-question";
        heading.textContent = q.question;
        container.appendChild(heading);

        const optionBox = document.createElement("div");
        optionBox.className = "quiz-options";
        optionBox.setAttribute("role", "group");
        optionBox.setAttribute("aria-label", "Answer choices");
        container.appendChild(optionBox);

        const feedback = document.createElement("p");
        feedback.className = "quiz-feedback";
        feedback.setAttribute("aria-live", "polite");
        container.appendChild(feedback);

        const nextBtn = document.createElement("button");
        nextBtn.className = "quiz-next";
        nextBtn.hidden = true;
        nextBtn.textContent = current === questions.length - 1 ? "See results" : "Next question";
        nextBtn.addEventListener("click", function () {
            current++;
            if (current < questions.length) { showQuestion(); } else { showResults(); }
        });
        container.appendChild(nextBtn);

        const buttons = [];
        q.options.forEach(function (text, index) {
            const btn = document.createElement("button");
            btn.className = "quiz-option";
            btn.textContent = text;
            btn.addEventListener("click", function () {
                buttons.forEach(function (b) { b.disabled = true; });
                if (index === q.answer) {
                    score++;
                    btn.classList.add("correct");
                    feedback.textContent = "Correct! " + q.explanation;
                } else {
                    btn.classList.add("wrong");
                    buttons[q.answer].classList.add("correct");
                    feedback.textContent = "Not quite. " + q.explanation;
                }
                nextBtn.hidden = false;
                nextBtn.focus();
            });
            buttons.push(btn);
            optionBox.appendChild(btn);
        });
    }

    function showResults() {
        container.innerHTML = "";

        const result = document.createElement("p");
        result.className = "quiz-result";
        result.setAttribute("aria-live", "polite");
        container.appendChild(result);

        const again = document.createElement("button");
        again.className = "quiz-next";
        again.textContent = "Try again";
        again.addEventListener("click", function () {
            current = 0;
            score = 0;
            showQuestion();
        });

        if (score >= passMark) {
            const earned = completeLesson(quizId, xpReward);
            result.textContent = "You scored " + score + " out of " + questions.length + ". You passed! " +
                (earned ? "+" + xpReward + " XP." : "You already earned the XP for this quiz.");
            again.textContent = "Practice again";
        } else {
            result.textContent = "You scored " + score + " out of " + questions.length + ". You need " +
                passMark + " to pass. Review the lessons above and try again.";
        }
        container.appendChild(again);
    }

    showQuestion();
}
