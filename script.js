const app = document.getElementById('app');
let flippedCards = [];
let timer;
let timeLeft;

const levels = {
    simple: { grid: 6, time: 90, bonus: 15 },
    medium: { grid: 8, time: 60, bonus: 15 },
    hard: { grid: 10, time: 30, bonus: 10 },
    impossible: { grid: 14, time: 15, bonus: 15 }
};

function showMenu() {
    const best = localStorage.getItem('bestScore') || 0;
    app.innerHTML = `
        <h1>MEMORY ULTRA</h1>
        <div class="menu">
            <p>Record actuel : <strong>${best}s</strong> restantes</p>
            <button onclick="startGame('simple')">Simple</button>
            <button onclick="startGame('medium')">Medium</button>
            <button onclick="startGame('hard')">Hard</button>
            <button onclick="startGame('impossible')">Impossible</button>
        </div>
    `;
}

function startGame(diff) {
    const config = levels[diff];
    timeLeft = config.time;
    let pairsFound = 0;
    const totalPairs = (config.grid * config.grid) / 2;
    
    // Génération et mélange des cartes
    let symbols = [];
    for(let i=0; i < totalPairs; i++) { symbols.push(i); symbols.push(i); }
    symbols.sort(() => Math.random() - 0.5);

    app.innerHTML = `
        <h2>Temps : <span id="time">${timeLeft}</span>s</h2>
        <div id="grid"></div>
    `;

    const grid = document.getElementById('grid');
    grid.style.gridTemplateColumns = `repeat(${config.grid}, 1fr)`;

    symbols.forEach(val => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.value = val;
        card.textContent = "?";
        
        card.onclick = () => {
            // Sécurité : pas plus de 2 cartes et pas la même carte
            if (flippedCards.length < 2 && !card.classList.contains('flipped')) {
                card.textContent = card.dataset.value;
                card.classList.add('flipped');
                flippedCards.push(card);

                if (flippedCards.length === 2) {
                    checkMatch(config.bonus, () => {
                        pairsFound++;
                        if(pairsFound === totalPairs) win();
                    });
                }
            }
        };
        grid.appendChild(card);
    });

    // Gestion du compte à rebours
    timer = setInterval(() => {
        timeLeft--;
        const timeDisplay = document.getElementById('time');
        if(timeDisplay) timeDisplay.textContent = timeLeft;
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            alert("GAME OVER !");
            showMenu();
        }
    }, 1000);
}

function checkMatch(bonus, onWin) {
    const [c1, c2] = flippedCards;
    
    if (c1.dataset.value === c2.dataset.value) {
        // C'est une paire !
        setTimeout(() => {
            c1.classList.add('matched');
            c2.classList.add('matched');
            timeLeft += bonus; // On ajoute le bonus de temps
            flippedCards = [];
            onWin();
        }, 400);
    } else {
        // Raté
        setTimeout(() => {
            c1.textContent = "?";
            c2.textContent = "?";
            c1.classList.remove('flipped');
            c2.classList.remove('flipped');
            flippedCards = [];
        }, 700);
    }
}

function win() {
    clearInterval(timer);
    const best = localStorage.getItem('bestScore') || 0;
    if (timeLeft > best) localStorage.setItem('bestScore', timeLeft);
    alert("FÉLICITATIONS ! Temps restant : " + timeLeft + "s");
    showMenu();
}

showMenu();