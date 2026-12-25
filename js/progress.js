// progress.js
// The "engine" of the portal: saves XP, completed lessons and badges in the browser (localStorage).
// Every page loads this file first.

const STORAGE_KEY = "aiPortalProgress";

// The three modules and the items (lessons + quiz) inside each one.
// The dashboard uses this list to draw the progress bars.
const MODULES = [
    { name: "AI Fundamentals", items: ["fund-1", "fund-2", "fund-quiz"] },
    { name: "AI Tools and Techniques", items: ["tools-1", "tools-2", "tools-quiz"] },
    { name: "Ethical AI in School", items: ["ethics-1", "ethics-2", "ethics-quiz"] }
];

// Every badge has an id, a name, a description, and a check() function.
// check() returns true when the student has earned the badge.
const BADGES = [
    {
        id: "first-step",
        name: "First Step",
        description: "Complete your first lesson",
        check: function (state) { return state.completedLessons.length >= 1; }
    },
    {
        id: "ai-basics",
        name: "AI Basics",
        description: "Finish both Fundamentals lessons",
        check: function (state) {
            return state.completedLessons.includes("fund-1") && state.completedLessons.includes("fund-2");
        }
    },
    {
        id: "prompt-pro",
        name: "Prompt Pro",
        description: "Finish both AI Tools lessons",
        check: function (state) {
            return state.completedLessons.includes("tools-1") && state.completedLessons.includes("tools-2");
        }
    },
    {
        id: "integrity-champion",
        name: "Integrity Champion",
        description: "Finish both Ethics lessons",
        check: function (state) {
            return state.completedLessons.includes("ethics-1") && state.completedLessons.includes("ethics-2");
        }
    },
    {
        id: "quiz-whiz",
        name: "Quiz Whiz",
        description: "Pass your first quiz",
        check: function (state) {
            return state.completedLessons.some(function (id) { return id.endsWith("-quiz"); });
        }
    },
    {
        id: "level-2",
        name: "Level Up",
        description: "Reach level 2",
        check: function (state) { return getLevel(state.xp) >= 2; }
    },
    {
        id: "portal-master",
        name: "Portal Master",
        description: "Complete every lesson and quiz",
        check: function (state) {
            return MODULES.every(function (module) {
                return module.items.every(function (id) { return state.completedLessons.includes(id); });
            });
        }
    }
];

// Read the saved progress. If nothing is saved yet (or the data is damaged), start fresh.
function loadState() {
    const fresh = { xp: 0, completedLessons: [], badges: [] };
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) { return fresh; }
        const state = JSON.parse(saved);
        if (typeof state.xp !== "number" || !Array.isArray(state.completedLessons) || !Array.isArray(state.badges)) {
            return fresh;
        }
        return state;
    } catch (error) {
        return fresh;
    }
}

function saveState(state) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
        // Storage can be blocked (for example in private mode). The site still works, it just won't remember.
    }
}

// Every 50 XP is one level. (Change this one number to make levels easier or harder.)
const XP_PER_LEVEL = 50;

function getLevel(xp) {
    return Math.floor(xp / XP_PER_LEVEL) + 1;
}

// Give any badge the student has earned but doesn't have yet.
function checkBadges(state) {
    BADGES.forEach(function (badge) {
        if (!state.badges.includes(badge.id) && badge.check(state)) {
            state.badges.push(badge.id);
        }
    });
}

// Mark a lesson (or quiz) complete and add its XP.
// Returns true if XP was added, false if this lesson was already completed (no XP farming).
function completeLesson(lessonId, xpReward) {
    const state = loadState();
    if (state.completedLessons.includes(lessonId)) {
        return false;
    }
    state.completedLessons.push(lessonId);
    state.xp += xpReward;
    checkBadges(state);
    saveState(state);
    updateXpDisplay();
    return true;
}

// Show "Level X | Y XP" in the navigation bar.
function updateXpDisplay() {
    const state = loadState();
    const display = document.querySelector("#xp-display");
    if (display) {
        display.textContent = "Level " + getLevel(state.xp) + " | " + state.xp + " XP";
    }
}

// Run on every page load: award any badge that was earned before it existed, then show the XP.
(function () {
    const state = loadState();
    checkBadges(state);
    saveState(state);
    updateXpDisplay();
})();
