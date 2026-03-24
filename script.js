// --- State Management ---
const state = {
    workingDirFiles: 3,
    stagingAreaFiles: 0,
    localRepoCommits: 0,
    remoteRepoCommits: 0,
    currentBranch: 'master',
    hasDevBranch: false,
    commitHistory: []
};

// --- Quiz State ---
let currentQuestionIndex = 0;
let score = 0;

const questions = [
    {
        q: "What is the difference between Git and GitHub?",
        o: [
            "Git is a storage cloud, GitHub is a local tool",
            "Git is the version control tool, GitHub is the hosting platform for repos",
            "They are the exact same thing",
            "GitHub is for private code only"
        ],
        a: 1,
        e: "Git is the engine that tracks changes locally. GitHub is the 'Cloud' where you upload and share those changes."
    },
    {
        q: "Which command moves files from the Working Directory to the Staging Area?",
        o: ["git commit", "git push", "git add", "git init"],
        a: 2,
        e: "<code>git add</code> picks up your modified files and prepares them for the next snapshot (commit)."
    },
    {
        q: "What does 'git commit -m \"msg\"' do?",
        o: ["Uploads code to GitHub", "Deletes history", "Saves a snapshot of staged changes locally", "Creates a new branch"],
        a: 2,
        e: "A commit is a local checkpoint. The <code>-m</code> flag allows you to add a short descriptive message."
    },
    {
        q: "In DevOps, why do we use 'git pull' before starting work?",
        o: ["To clear local cache", "To download the latest changes from the team/remote", "To delete the master branch", "To reset login credentials"],
        a: 1,
        e: "<code>git pull</code> ensures your local machine has the latest updates from your teammates on GitHub before you add new code."
    },
    {
        q: "What is a 'Merge Conflict'?",
        o: ["A firewall error", "When Git cannot decide which change to keep from two branches", "When the server is down", "A bug in the index.html file"],
        a: 1,
        e: "Merge conflicts happen when the same line in the same file is modified differently in two branches being merged."
    },
    {
        q: "What does 'git reset --soft HEAD~1' do?",
        o: ["Deletes all work forever", "Undoes the last commit but keeps changes in staging", "Deletes the current branch", "Replaces local files with remote ones"],
        a: 1,
        e: "The <code>--soft</code> flag is safer; it removes the commit record but keeps your code changes ready to be committed again."
    },
    {
        q: "Which command shows the project's commit history?",
        o: ["git status", "git ls", "git log", "git show"],
        a: 2,
        e: "<code>git log</code> displays the full list of commits, including IDs, authors, and dates."
    },
    {
        q: "What is the 'Main' or 'Master' branch used for?",
        o: ["For testing experimental code", "For production-ready, stable code", "For storing login passwords", "For temporary backups"],
        a: 1,
        e: "In a professional DevOps workflow, 'Main' should always be the stable version of the application."
    },
    {
        q: "What happens if you run 'git reset --hard'?",
        o: ["It asks for password", "It undoes a commit and deletes all unsaved changes", "It renames a branch", "It makes a backup"],
        a: 1,
        e: "Caution! <code>--hard</code> wipes out your working directory changes. Use it only when you want to start over."
    },
    {
        q: "Which command is used to switch between branches?",
        o: ["git switch / git checkout", "git move", "git jump", "git change"],
        a: 0,
        e: "Both <code>git checkout [branch]</code> and the newer <code>git switch [branch]</code> move your working directory to a different branch."
    },
    {
        q: "What is 'git clone'?",
        o: ["Deletes a repository", "Downloads a copy of an existing remote repo to your local machine", "Renames a file", "Uploads secret keys"],
        a: 1,
        e: "Cloning setup your local folders with a full copy of the remote project history."
    },
    {
        q: "What does 'git status' show?",
        o: ["The list of all branches", "The history of all authors", "Which files are modified and what is currently staged", "The server speed"],
        a: 2,
        e: "It's the most common command! It tells you exactly what is happening in your Working Directory and Staging Area."
    },
    {
        q: "Why do we use specific branches for features (Feature Branching)?",
        o: ["To make the project larger", "To work on new features without breaking the stable Main branch", "To hide code from others", "Because master branch is locked"],
        a: 1,
        e: "Branching allows parallel development. Multiple people can work on different things without interfering with each other."
    },
    {
        q: "What is 'git merge'?",
        o: ["Splitting a file in two", "Combining changes from one branch into another", "Deleting old commits", "Merging two different GitHub accounts"],
        a: 1,
        e: "Merge is the way we bring 'Feature' branch improvements back into the 'Main' stable project."
    },
    {
        q: "What is the Staging Area?",
        o: ["A cloud server", "A temporary area where files stay before being committed", "The bin folder", "Where rejected code goes"],
        a: 1,
        e: "It is the 'Waiting Room' for your changes. You 'Add' to the stage and then 'Commit' from the stage."
    }
];

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    updateFiles();
    updateBranchIndicator();
    loadQuestion();
    logTerminal("System started. Workspace Ready.", "system");
});

// --- Terminal Logger ---
function logTerminal(msg, type = "cmd") {
    const term = document.getElementById('terminal-body');
    const line = document.createElement('p');

    if (type === "cmd") {
        line.innerHTML = `<span class="term-log">$</span> <span class="term-cmd">${msg}</span>`;
    } else if (type === "system") {
        line.innerHTML = `<span class="term-line">${msg}</span>`;
    } else if (type === "log") {
        line.innerHTML = `<span class="term-commit-id">${msg}</span>`;
    } else if (type === "diff") {
        line.innerHTML = `<span class="term-diff-add">${msg}</span>`;
    } else if (type === "status") {
        line.innerHTML = `<span class="term-diff-sub">${msg}</span>`;
    }

    term.appendChild(line);
    renderInputLine();
    term.scrollTop = term.scrollHeight;
}

function renderInputLine() {
    const term = document.getElementById('terminal-body');
    // Remove existing input if any
    const oldInput = document.getElementById('active-input-line');
    if (oldInput) oldInput.remove();

    const inputLine = document.createElement('div');
    inputLine.id = 'active-input-line';
    inputLine.className = 'terminal-input-line';
    inputLine.innerHTML = `
        <span class="term-log">$</span>
        <input type="text" id="term-input" class="term-input" autofocus autocomplete="off" spellcheck="false">
    `;
    term.appendChild(inputLine);

    const input = document.getElementById('term-input');
    input.focus();
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const cmd = input.value.trim();
            if (cmd) handleCommand(cmd);
            input.value = '';
        }
    });

    // Refocus input if user clicks terminal
    term.onclick = () => input.focus();
}

function handleCommand(cmd) {
    const cleanCmd = cmd.toLowerCase().replace('git ', '');

    if (cmd === 'clear') {
        document.getElementById('terminal-body').innerHTML = '';
        renderInputLine();
        return;
    }

    if (!cmd.startsWith('git ')) {
        logTerminal(`Command not found: ${cmd}`, "system");
        return;
    }

    switch (cleanCmd) {
        case 'add .':
        case 'add': simulateAdd(); break;
        case 'commit':
        case 'commit -m': simulateCommit(); break;
        case 'push': simulatePush(); break;
        case 'status': simulateStatus(); break;
        case 'log': simulateLog(); break;
        case 'log --oneline': simulateLogOneline(); break;
        case 'diff': simulateDiff(); break;
        case 'branch dev': simulateBranch(); break;
        case 'checkout dev':
        case 'checkout master': simulateCheckout(); break;
        case 'merge dev': simulateMerge(); break;
        case 'pull': simulatePull(); break;
        default:
            logTerminal(`Unknown git command: ${cmd}`, "system");
    }
}

// --- Command Simulation Logic ---
function updateFiles() {
    const containers = {
        'files-dir': state.workingDirFiles,
        'files-stage': state.stagingAreaFiles,
        'files-repo': state.localRepoCommits,
        'files-remote': state.remoteRepoCommits
    };

    for (const [id, count] of Object.entries(containers)) {
        const container = document.getElementById(id);
        if (!container) continue;
        container.innerHTML = '';

        let color = '#3b82f6';
        if (id === 'files-stage') color = '#8b5cf6';
        if (id === 'files-repo') color = state.currentBranch === 'dev' ? '#10b981' : '#34d399';
        if (id === 'files-remote') color = '#ec4899';

        for (let i = 0; i < count; i++) {
            const blob = document.createElement('div');
            blob.className = 'file-blob';
            blob.style.backgroundColor = color;
            container.appendChild(blob);
        }
    }
}

function updateBranchIndicator() {
    const status = document.getElementById('branch-status');
    const tag = document.getElementById('branch-tag');
    if (status) status.innerHTML = `Branch: <b>${state.currentBranch}</b>`;
    if (tag) tag.innerText = `branch: ${state.currentBranch}`;

    if (tag) tag.style.boxShadow = state.currentBranch === 'dev' ? '0 0 10px rgba(16, 185, 129, 0.5)' : '';
}

function simulateStatus() {
    logTerminal("git status");
    logTerminal(`On branch ${state.currentBranch}`, "system");

    let staged = state.stagingAreaFiles > 0;
    let untracked = state.workingDirFiles > 0;

    if (staged) {
        logTerminal("Changes to be committed:", "system");
        logTerminal("  (use \"git restore --staged <file>...\" to unstage)", "system");
        logTerminal("        modified:   index.html", "diff");
    }

    if (untracked) {
        logTerminal("Untracked files:", "system");
        logTerminal("  (use \"git add <file>...\" to include in what will be committed)", "system");
        logTerminal("        index.html", "status");
    }

    if (!staged && !untracked) {
        logTerminal("nothing to commit, working tree clean", "system");
    }
}

function simulateAdd() {
    if (state.workingDirFiles > 0) {
        state.workingDirFiles--;
        state.stagingAreaFiles++;
        updateFiles();
        logTerminal("git add .");
        logTerminal("Files moved from Working Dir to Staging Area.", "system");
    } else {
        logTerminal("No changes to add!", "system");
    }
}

function simulateCommit() {
    if (state.stagingAreaFiles > 0) {
        state.stagingAreaFiles = 0;
        state.localRepoCommits++;
        const id = Math.random().toString(16).substr(2, 7);
        state.commitHistory.push(id);
        updateFiles();
        logTerminal(`git commit -m "Snapshot ${id}"`);
        logTerminal(`Created commit: ${id}`, "system");
    } else {
        logTerminal("Nothing to commit (staging empty)", "system");
    }
}

function simulatePush() {
    state.remoteRepoCommits = state.localRepoCommits;
    updateFiles();
    logTerminal("git push");
    logTerminal("Local history synced to Cloud/GitHub.", "system");
}

function simulateLog() {
    logTerminal("git log");
    if (state.commitHistory.length === 0) {
        logTerminal("No commits found.", "system");
    } else {
        state.commitHistory.slice().reverse().forEach((id, i) => {
            logTerminal(`commit ${id} (HEAD -> ${state.currentBranch})`, "log");
            logTerminal(`Author: Chanakya Reddy <chanakya@aws-demo.com>`, "system");
            logTerminal(`Date: March 2026`, "system");
        });
    }
}

function simulateLogOneline() {
    logTerminal("git log --oneline");
    state.commitHistory.slice().reverse().forEach(id => {
        logTerminal(`${id} Snapshot commit`, "log");
    });
}

function simulateDiff() {
    logTerminal("git diff");
    logTerminal("--- a/index.html", "system");
    logTerminal("+++ b/index.html", "system");
    logTerminal("+ <p>New feature line added!</p>", "diff");
}

function simulateResetSoft() {
    if (state.localRepoCommits > 0) {
        state.localRepoCommits--;
        state.stagingAreaFiles++;
        state.commitHistory.pop();
        updateFiles();
        logTerminal("git reset --soft HEAD~1");
        logTerminal("Commit undone. Changes kept in Staging Area.", "system");
    }
}

function simulateResetHard() {
    if (state.localRepoCommits > 0) {
        state.localRepoCommits--;
        state.workingDirFiles++;
        state.commitHistory.pop();
        updateFiles();
        logTerminal("git reset --hard HEAD~1");
        logTerminal("Changes discarded. Working Dir reset to previous state.", "system");
    }
}

function simulateRevert() {
    if (state.commitHistory.length > 0) {
        state.localRepoCommits++;
        const lastId = state.commitHistory[state.commitHistory.length - 1];
        const newId = Math.random().toString(16).substr(2, 7);
        state.commitHistory.push(newId);
        updateFiles();
        logTerminal(`git revert HEAD`);
        logTerminal(`[${state.currentBranch} ${newId}] Revert "Snapshot ${lastId}"`, "system");
        logTerminal("1 file changed, 1 deletion(-)", "system");
    } else {
        logTerminal("Nothing to revert!", "system");
    }
}

function simulateBranch() {
    state.hasDevBranch = true;
    logTerminal("git branch dev");
}

function simulateCheckout() {
    if (!state.hasDevBranch) {
        logTerminal("Error: Branch 'dev' does not exist.", "system");
        return;
    }
    state.currentBranch = state.currentBranch === 'master' ? 'dev' : 'master';
    updateBranchIndicator();
    updateFiles();
    logTerminal(`git checkout ${state.currentBranch}`);
    logTerminal(`Switched to branch '${state.currentBranch}'`, "system");
}

function simulateMerge() {
    if (state.currentBranch !== 'master') {
        logTerminal("git merge dev (Error: Must be on master)", "system");
        return;
    }
    logTerminal("git merge dev");
    logTerminal("Fast-forward merge success!", "system");
}

function simulatePull() {
    state.localRepoCommits = state.remoteRepoCommits;
    state.workingDirFiles = 0;
    state.stagingAreaFiles = 0;
    updateFiles();
    logTerminal("git pull");
    logTerminal("Latest updates merged from Cloud.", "system");
}

function resetSimulation() {
    state.workingDirFiles = 3;
    state.stagingAreaFiles = 0;
    state.localRepoCommits = 0;
    state.remoteRepoCommits = 0;
    state.currentBranch = 'master';
    state.hasDevBranch = false;
    state.commitHistory = [];
    document.getElementById('terminal-body').innerHTML = '<p class="term-line">Terminal reset. Workspace clean.</p>';
    updateFiles();
    updateBranchIndicator();
}

// --- Quiz Logic ---
function loadQuestion() {
    const q = questions[currentQuestionIndex];
    const qNum = document.getElementById('question-number');
    const qText = document.getElementById('question-text');
    if (qNum) qNum.innerText = `Question ${currentQuestionIndex + 1}/${questions.length}`;
    if (qText) qText.innerText = q.q;

    const optionsContainer = document.getElementById('options-container');
    if (!optionsContainer) return;
    optionsContainer.innerHTML = '';

    q.o.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.onclick = () => selectOption(index);
        optionsContainer.appendChild(btn);
    });

    const expCont = document.getElementById('explanation-container');
    if (expCont) expCont.classList.add('hidden');
}

function selectOption(index) {
    const q = questions[currentQuestionIndex];
    const btns = document.querySelectorAll('.option-btn');

    if (index === q.a) {
        btns[index].classList.add('correct');
        score++;
    } else {
        btns[index].classList.add('wrong');
        btns[q.a].classList.add('correct');
    }

    btns.forEach(b => b.disabled = true);

    const expText = document.getElementById('explanation-text');
    if (expText) expText.innerHTML = (index === q.a ? "✅ <b>Correct!</b> " : "❌ <b>Incorrect.</b> ") + q.e;
    const expCont = document.getElementById('explanation-container');
    if (expCont) expCont.classList.remove('hidden');
}

function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        loadQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    const qCont = document.getElementById('quiz-container');
    if (qCont) qCont.classList.add('hidden');
    const results = document.getElementById('quiz-results');
    if (results) results.classList.remove('hidden');
    const scoreText = document.getElementById('score-text');

    let feedback = "Great job, Chanakya!";
    if (score < 5) feedback = "Time for more study! Try again.";
    else if (score < 10) feedback = "Not bad! Keep practicing.";

    if (scoreText) scoreText.innerText = `You scored ${score} out of ${questions.length}! ${feedback}`;
}

function restartQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    const qCont = document.getElementById('quiz-container');
    if (qCont) qCont.classList.remove('hidden');
    const results = document.getElementById('quiz-results');
    if (results) results.classList.add('hidden');
    loadQuestion();
}

// --- Modal Helper Functions ---
function showExplanation(cmd) {
    const info = commandExplanations[cmd];
    if (!info) return;

    const modal = document.getElementById('explanation-modal');
    const modalBody = document.getElementById('modal-body');

    modalBody.innerHTML = `
        <h3>${info.title}</h3>
        <p>${info.description}</p>
        
        ${info.diagram ? `
            <div class="diagram-container">
                ${info.diagram}
            </div>
        ` : ''}

        <div class="example-box">
            <strong>Example:</strong><br>
            <code>${info.example}</code>
        </div>
    `;

    modal.classList.remove('hidden');
}

function closeModal() { document.getElementById('explanation-modal').classList.add('hidden'); }
window.onclick = function (event) { if (event.target == document.getElementById('explanation-modal')) closeModal(); }

const commandExplanations = {
    'init': {
        title: 'git init 🏗️',
        description: 'Starting your journey! Initializes a new Git repository. This creates a hidden <code>.git</code> folder in your project where Git tracks all changes.',
        example: 'git init',
        diagram: `
            <svg viewBox="0 0 400 100" class="git-diagram-svg">
                <circle cx="200" cy="50" r="15" class="node pulse-node" />
                <text x="180" y="85" class="label-text">Repo Born</text>
            </svg>
        `
    },
    'add': {
        title: 'git add 🛒',
        description: 'Moves files from the Working Directory to the Staging Area. It tells Git you want to include these changes in the next snapshot.',
        example: 'git add index.html OR git add .',
        diagram: `
            <svg viewBox="0 0 400 100" class="git-diagram-svg">
                <path d="M 50 50 L 350 50" class="branch-line" />
                <rect x="40" y="30" width="60" height="40" rx="5" fill="rgba(255,255,255,0.05)" stroke="white" stroke-dasharray="4" />
                <text x="35" y="85" class="branch-label">Working Dir</text>
                
                <rect x="290" y="30" width="60" height="40" rx="5" fill="rgba(139, 92, 246, 0.1)" stroke="#8b5cf6" stroke-dasharray="4" />
                <text x="290" y="85" class="branch-label" style="fill: #8b5cf6;">Staging Area</text>

                <circle cx="70" cy="50" r="8" class="node moving-node" style="animation-duration: 3s;" />
                <text x="135" y="45" class="label-text">Moving files...</text>
            </svg>
        `
    },
    'commit': {
        title: 'git commit 📸',
        description: 'The snapshot! Saves a permanent version of your staged changes to the Local Repository with a unique ID.',
        example: 'git commit -m "Initial commit"',
        diagram: `
            <svg viewBox="0 0 400 100" class="git-diagram-svg">
                <text x="10" y="20" class="branch-label">Main Branch</text>
                <path d="M 50 50 L 350 50" class="branch-line main" />
                <circle cx="50" cy="50" r="8" class="node" />
                <circle cx="150" cy="50" r="8" class="node anim-delay-1" />
                <circle cx="250" cy="50" r="10" class="node pulse-node anim-delay-2" style="fill: #10b981;" />
                <text x="235" y="85" class="branch-label" style="fill: #10b981;">Snapshot Saved</text>
            </svg>
        `
    },
    'push': {
        title: 'git push ☁️',
        description: 'Sends your local snapshots to a remote server like GitHub or AWS CodeCommit so others can see your work.',
        example: 'git push origin master',
        diagram: `
            <svg viewBox="0 0 400 120" class="git-diagram-svg">
                <text x="50" y="25" class="branch-label">Local PC</text>
                <path d="M 50 50 L 150 50" class="branch-line main" />
                <circle cx="50" cy="50" r="6" class="node" />
                <circle cx="100" cy="50" r="6" class="node" />
                
                <path d="M 120 50 Q 200 50 200 10" class="branch-line anim-delay-1" style="stroke: #ec4899; stroke-dasharray: 5;" />
                
                <g class="cloud-pulse">
                    <path d="M 230 20 Q 200 20 200 40 Q 200 60 230 60 L 300 60 Q 330 60 330 40 Q 330 20 300 20 Z" fill="rgba(236, 72, 153, 0.2)" stroke="#ec4899" />
                    <text x="235" y="45" class="branch-label" style="fill: #ec4899;">GitHub Cloud</text>
                </g>
                <text x="145" y="75" class="label-text">Uploading code...</text>
            </svg>
        `
    },
    'branch': {
        title: 'git branch 🌿',
        description: 'Creates separate paths for features. "Master" is usually for production, while "dev" is for experimentation.',
        example: 'git branch dev',
        diagram: `
            <svg viewBox="0 0 400 100" class="git-diagram-svg">
                <text x="10" y="30" class="branch-label">Main Branch</text>
                <path d="M 50 40 L 300 40" class="branch-line main" />
                <circle cx="80" cy="40" r="8" class="node" />
                
                <path d="M 80 40 L 120 70 L 250 70" class="branch-line feature anim-delay-1" />
                <text x="210" y="90" class="branch-label" style="fill: #f59e0b;">New Feature Branch</text>
            </svg>
        `
    },
    'checkout': {
        title: 'git checkout 🏃',
        description: 'Teleportation! Allows you to switch between different branches or go back to a specific commit.',
        example: 'git checkout dev',
        diagram: `
            <svg viewBox="0 0 400 110" class="git-diagram-svg">
                <text x="10" y="30" class="branch-label">Main</text>
                <path d="M 50 40 L 300 40" class="branch-line main" />
                <text x="10" y="85" class="branch-label" style="fill: #f59e0b;">Feature</text>
                <path d="M 80 40 L 120 75 L 300 75" class="branch-line feature" />
                
                <circle cx="200" cy="40" r="8" class="node" />
                <circle cx="200" cy="75" r="8" class="node feature" />
                
                <text x="180" y="25" class="branch-label moving-node" style="fill: #3b82f6;">HEAD -> master</text>
            </svg>
        `
    },
    'merge': {
        title: 'git merge 🤝',
        description: 'Combines changes from different branches into one. Used to bring feature branch code back into master.',
        example: 'git merge dev',
        diagram: `
            <svg viewBox="0 0 450 120" class="git-diagram-svg">
                <text x="10" y="30" class="branch-label">Main Branch</text>
                <path d="M 50 40 L 350 40" class="branch-line main" />
                <circle cx="50" cy="40" r="8" class="node" />
                <circle cx="120" cy="40" r="8" class="node" />
                <circle cx="330" cy="40" r="10" class="node pulse-node anim-delay-4" style="fill: #10b981;" />

                <text x="10" y="100" class="branch-label" style="fill: #f59e0b;">Dev/Feature Branch</text>
                <path d="M 120 40 L 160 80 L 260 80 L 330 40" class="branch-line feature anim-delay-1" />
                <circle cx="190" cy="80" r="8" class="node feature anim-delay-2" />
                <circle cx="260" cy="80" r="8" class="node feature anim-delay-3" />
                
                <text x="280" y="25" class="branch-label" style="fill: #10b981;">Merge Complete</text>
            </svg>
        `
    },
    'rebase': {
        title: 'git rebase ⚡',
        description: 'Moves your feature branch to start from the latest commit on master. It creates a linear history by "re-playing" your changes.',
        example: 'git rebase master',
        diagram: `
            <svg viewBox="0 0 400 100" class="git-diagram-svg">
                <text x="10" y="30" class="branch-label">Main Branch</text>
                <path d="M 50 50 L 350 50" class="branch-line main" />
                <circle cx="50" cy="50" r="8" class="node" />
                <circle cx="120" cy="50" r="8" class="node" />
                <circle cx="190" cy="50" r="8" class="node" />
                
                <text x="210" y="85" class="branch-label" style="fill: #f59e0b;">Re-played History</text>
                <circle cx="260" cy="50" r="8" class="node feature anim-delay-1" />
                <circle cx="330" cy="50" r="8" class="node feature anim-delay-2" />
            </svg>
        `
    },
    'stash': {
        title: 'git stash 🥡',
        description: 'Temporarily shelves (or stashes) changes you\'ve made to your working copy so you can work on something else, and then come back and re-apply them later.',
        example: 'git stash pop',
        diagram: `
            <svg viewBox="0 0 400 100" class="git-diagram-svg">
                <text x="10" y="30" class="branch-label">Main Branch</text>
                <path d="M 50 50 L 350 50" class="branch-line main" />
                <circle cx="100" cy="50" r="8" class="node" />
                <circle cx="200" cy="50" r="8" class="node pulse-node" style="fill: #f59e0b; opacity: 0.5;" />
                <text x="180" y="85" class="branch-label" style="fill: #f59e0b;">Hidden in Stash</text>
            </svg>
        `
    },
    'pull': {
        title: 'git pull 📥',
        description: 'The sync-up. Downloads latest changes from GitHub and merges them into your local branch automatically.',
        example: 'git pull origin master',
        diagram: `
            <svg viewBox="0 0 400 120" class="git-diagram-svg">
                <g class="cloud-pulse">
                    <path d="M 50 20 Q 20 20 20 40 Q 20 60 50 60 L 120 60 Q 150 60 150 40 Q 150 20 120 20 Z" fill="rgba(236, 72, 153, 0.1)" stroke="#ec4899" />
                    <text x="50" y="45" class="branch-label" style="fill: #ec4899;">Cloud Repo</text>
                </g>
                <path d="M 120 50 Q 200 50 200 90" class="branch-line anim-delay-1" style="stroke: #3b82f6; stroke-dasharray: 5;" />
                <text x="150" y="110" class="branch-label">Local PC (Syncing)</text>
            </svg>
        `
    },
    'clone': {
        title: 'git clone 👥',
        description: 'Downloads a complete copy of a repository from GitHub to your computer, including all its history.',
        example: 'git clone https://github.com/user/repo.git'
    },
    'log': {
        title: 'git log 📜',
        description: 'The history book. Shows a list of every commit ever made in the project, who made it, and when.',
        example: 'git log --oneline',
        diagram: `
            <svg viewBox="0 0 400 100" class="git-diagram-svg">
                <text x="10" y="30" class="branch-label">Commit Timeline</text>
                <circle cx="50" cy="50" r="8" class="node" />
                <circle cx="150" cy="50" r="8" class="node anim-delay-1" />
                <circle cx="250" cy="50" r="8" class="node anim-delay-2" />
                <circle cx="350" cy="50" r="8" class="node anim-delay-3" />
                <path d="M 50 50 L 350 50" class="branch-line main" />
            </svg>
        `
    },
    'diff': {
        title: 'git diff 🔍',
        description: 'Spot the difference. Shows exactly which lines of code were added or deleted since your last commit.',
        example: 'git diff index.html'
    },
    'reset': {
        title: 'git reset ⏪',
        description: 'The local undo. Moves your current branch back to a previous commit. <code>--hard</code> deletes changes, <code>--soft</code> keeps them staged.',
        example: 'git reset --hard HEAD~1',
        diagram: `
            <svg viewBox="0 0 400 100" class="git-diagram-svg">
                <text x="10" y="30" class="branch-label">Undo/Go Back</text>
                <path d="M 350 50 L 50 50" class="branch-line" style="stroke: #f43f5e;" />
                <circle cx="350" cy="50" r="8" class="node" style="fill: #f43f5e; opacity: 0.3;" />
                <circle cx="250" cy="50" r="8" class="node" style="fill: #f43f5e; opacity: 0.6;" />
                <circle cx="150" cy="50" r="10" class="node pulse-node" />
                <text x="135" y="85" class="branch-label">New HEAD</text>
            </svg>
        `
    },
    'status': {
        title: 'git status 📊',
        description: 'The dashboard. Tells you which files are modified, which are staged, and what branch you are currently on.',
        example: 'git status'
    },
    'revert': {
        title: 'git revert 🔄',
        description: 'The safe undo. Creates a NEW commit that does the exact opposite of a previous commit, keeping history intact.',
        example: 'git revert [commit-id]',
        diagram: `
            <svg viewBox="0 0 450 120" class="git-diagram-svg">
                <text x="10" y="30" class="branch-label">Main Timeline</text>
                <path d="M 50 40 L 350 40" class="branch-line main" />
                <circle cx="50" cy="40" r="8" class="node" />
                <circle cx="150" cy="40" r="8" class="node" style="fill: #f43f5e;" />
                <circle cx="250" cy="40" r="8" class="node" />
                <path d="M 150 40 Q 200 90 350 40" class="branch-line anim-delay-1" style="stroke: #10b981; stroke-dasharray: 5;" />
                <circle cx="350" cy="40" r="10" class="node pulse-node anim-delay-2" style="fill: #10b981;" />
                <text x="280" y="25" class="branch-label" style="fill: #10b981;">New Fix Commit</text>
            </svg>
        `
    }
};

