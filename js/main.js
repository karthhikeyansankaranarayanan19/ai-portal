// main.js
// Lesson buttons: the student has to wait while reading, then can mark the lesson complete.

// How many seconds the student must wait before the button unlocks.
// (While testing you can change this to 5, but set it back to 45 before you submit.)
const READ_TIME = 45;

function startCountdown(btn, readyText) {
    let secondsLeft = READ_TIME;
    btn.disabled = true;
    btn.classList.add("waiting");
    btn.textContent = "Read the lesson... " + secondsLeft + "s";

    const timer = setInterval(function () {
        secondsLeft--;
        if (secondsLeft > 0) {
            btn.textContent = "Read the lesson... " + secondsLeft + "s";
        } else {
            clearInterval(timer);
            btn.disabled = false;
            btn.classList.remove("waiting");
            btn.textContent = readyText;
        }
    }, 1000);
}

document.querySelectorAll(".complete-btn").forEach(function (btn) {
    const lessonId = btn.dataset.lesson;
    const xp = Number(btn.dataset.xp);
    const readyText = btn.textContent;

    // Already finished before? Show it as completed, no timer.
    if (loadState().completedLessons.includes(lessonId)) {
        btn.textContent = "Completed";
        btn.disabled = true;
        return;
    }

    startCountdown(btn, readyText);

    btn.addEventListener("click", function () {
        const earned = completeLesson(lessonId, xp);
        if (earned) {
            btn.textContent = "Completed";
            btn.disabled = true;
        }
    });
});
