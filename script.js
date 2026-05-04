const app = document.getElementById('app');
let flippedCards = [];
let timer;
let timeLeft;

const levels = {
    simple: { grid: 6, time: 90, bonus: 15 },
    medium: { grid: 8, time: 60, bonus: 15 },
    hard: { grid: 10, time: 30, bonus: 10 },
    impossible: { grid: 14, time: 15, bonus: 15 } // J'ai mis 14x14 pour que ce soit jouable
};

function showMenu() {
    // Récupération du score dans le LocalStorage
    const best = localStorage.getItem('bestScore') || 0;
    app.innerHTML = `
        <h1>Memory Game</h1>
        <p>Record : ${best} secondes restantes</p>
        <button onclick="startGame('simple')">Simple (6x6)</button>
        <button onclick="startGame('medium')">Medium (8x8)</button>
        <button onclick="startGame('hard')">Hard (10x10)</button>
        <button onclick="startGame('impossible')">Impossible (14x14)</button>
    `;
}

function startGame(difficulty) {
    const config = levels[difficulty];
    timeLeft = config.time;
    let pairsFound = 0;
    const totalPairs = (config.grid * config.grid) / 2;
    
    // Créer les chiffres et les mélanger
    let deck = [];
    for(let i=0; i < totalPairs; i++) { deck.push(i, i); }
    deck.sort(() => Math.random() - 0.5);

    app.innerHTML = `<h2>Temps : <span id="time">${timeLeft}</span>s</h2><div id="grid"></div>`;
    const grid = document.getElementById('grid');
    grid.style.gridTemplateColumns = `repeat(${config.grid}, 1fr)`;

    deck.forEach(val => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.value = val;
        card.textContent = "?";
        
        card.onclick = function() {
            if (flippedCards.length < 2 && !card.classList.contains('flipped')) {
                card.textContent = card.dataset.value;
                card.classList.add('flipped');
                flippedCards.push(card);

                if (flippedCards.length === 2) {
                    if (flippedCards[0].dataset.value === flippedCards[1].dataset.value) {
                        // Paire trouvée
                        timeLeft += config.bonus;
                        pairsFound++;
                        flippedCards.forEach(c => c.classList.add('matched'));
                        flippedCards = [];
                        if (pairsFound === totalPairs) win(timeLeft);
                    } else {
                        // Pas une paire : on retourne après 0.5s
                        setTimeout(() => {
                            flippedCards.forEach(c => {
                                c.textContent = "?";
                                c.classList.remove('flipped');
                            });
                            flippedCards = [];
                        }, 500);
                    }
                }
            }
        };
        grid.appendChild(card);
    });

    timer = setInterval(() => {
        timeLeft--;
        document.getElementById('time').textContent = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(timer);
            alert("Perdu !");
            showMenu();
        }
    }, 1000);
}

function win(score) {
    clearInterval(timer);
    // Sauvegarde du score si c'est le meilleur
    const oldScore = localStorage.getItem('bestScore') || 0;
    if (score > oldScore) localStorage.setItem('bestScore', score);
    alert("Gagné ! Score : " + score);
    showMenu();
}

showMenu();