// dashboard.js
// Draws the Dashboard page: level, XP, a progress bar per module, and the badge cards.
// It uses MODULES, BADGES, loadState and getLevel from progress.js.

// Fill a progress bar (a .bar element) to a percentage and tell screen readers the value.
function setBar(bar, percent) {
    bar.querySelector(".bar-fill").style.width = percent + "%";
    bar.setAttribute("aria-valuenow", String(Math.round(percent)));
}

function renderLevel(state) {
    const xpIntoLevel = state.xp % XP_PER_LEVEL;
    document.querySelector("#level-text").textContent = "Level " + getLevel(state.xp);
    document.querySelector("#xp-text").textContent =
        state.xp + " XP total. " + (XP_PER_LEVEL - xpIntoLevel) + " XP to the next level.";
    setBar(document.querySelector("#level-bar"), (xpIntoLevel / XP_PER_LEVEL) * 100);
}

function renderModules(state) {
    const list = document.querySelector("#module-list");
    list.innerHTML = "";

    MODULES.forEach(function (module) {
        const done = module.items.filter(function (id) {
            return state.completedLessons.includes(id);
        }).length;
        const percent = (done / module.items.length) * 100;

        const wrapper = document.createElement("div");
        wrapper.className = "module";

        const label = document.createElement("p");
        label.textContent = module.name + ": " + done + " of " + module.items.length + " done";
        wrapper.appendChild(label);

        const bar = document.createElement("div");
        bar.className = "bar";
        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-label", module.name + " progress");
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", "100");
        const fill = document.createElement("div");
        fill.className = "bar-fill";
        bar.appendChild(fill);
        setBar(bar, percent);

        wrapper.appendChild(bar);
        list.appendChild(wrapper);
    });
}

function renderBadges(state) {
    const list = document.querySelector("#badge-list");
    list.innerHTML = "";

    BADGES.forEach(function (badge) {
        const earned = state.badges.includes(badge.id);

        const card = document.createElement("li");
        card.className = "badge " + (earned ? "earned" : "locked");

        const name = document.createElement("strong");
        name.textContent = badge.name;
        const description = document.createElement("span");
        description.textContent = badge.description;
        const status = document.createElement("em");
        // Words as well as colour, so the status is clear to everyone.
        status.textContent = earned ? "Earned" : "Locked";

        card.appendChild(name);
        card.appendChild(description);
        card.appendChild(status);
        list.appendChild(card);
    });
}

function renderDashboard() {
    const state = loadState();
    renderLevel(state);
    renderModules(state);
    renderBadges(state);
}

renderDashboard();

// Reset button: lets a new student (or a judge) start from zero.
document.querySelector("#reset-btn").addEventListener("click", function () {
    if (confirm("Reset all your progress? This cannot be undone.")) {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    }
});
