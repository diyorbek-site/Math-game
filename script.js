// Konfetti kutubxonasini yuklash (Internet bo'lishi kerak)
const script = document.createElement('script');
script.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.5.1/dist/confetti.browser.min.js';
document.head.appendChild(script);

let score = 0;
let level = 1;
let streak = 0;
let currentAnswer = "";
let correctAnswer = 0;
let playerName = "";

// O'yinni ism bilan boshlash
function startGame() {
    const input = document.getElementById('player-name');
    if (input.value.trim() === "") {
        alert("Iltimos, ismingizni yozing!");
        return;
    }
    playerName = input.value;
    document.getElementById('name-modal').style.display = 'none';
    speak(`Salom ${playerName}, oyinni boshlaymiz!`);
    updateLeaderboard();
}

// Ballarni saqlash funksiyasi (checkResult ichida chaqiriladi)
function saveHighScore() {
    let scores = JSON.parse(localStorage.getItem('mathScores')) || [];
    const newEntry = { name: playerName, score: score };
    
    // Eski natijasini tekshirish yoki yangisini qo'shish
    const existingPlayer = scores.find(s => s.name === playerName);
    if (existingPlayer) {
        if (score > existingPlayer.score) existingPlayer.score = score;
    } else {
        scores.push(newEntry);
    }

    scores.sort((a, b) => b.score - a.score);
    scores = scores.slice(0, 5); // Faqat Top 5
    localStorage.setItem('mathScores', JSON.stringify(scores));
    updateLeaderboard();
}

// Jadvalni yangilash
function updateLeaderboard() {
    const list = document.getElementById('high-scores');
    const scores = JSON.parse(localStorage.getItem('mathScores')) || [];
    list.innerHTML = scores.map(s => `<li><span>${s.name}</span> <b>${s.score}</b></li>`).join('');
}

// checkResult funksiyasi oxiriga saveHighScore() ni qo'shib qo'ying

// Ovoz berish funksiyasi
function speak(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'uz-UZ'; 
    utterance.pitch = 1.2;
    window.speechSynthesis.speak(utterance);
}

// O'yinni noldan boshlash (Reset)
function resetGame() {
    score = 0;
    level = 1;
    streak = 0;
    document.getElementById('score').innerText = score;
    document.getElementById('level').innerText = level;
    speak("Hammasi boshidan! Omad yor bo'lsin.");
    generateTask();
}

// Misol yaratish
function generateTask() {
    // Murakkablik mantiqi: Levelga qarab sonlar oralig'i kengayadi
    let min = 1;
    let max = 10; // Boshlang'ich (Level 1)

    if (level === 2) { min = 10; max = 50; }
    else if (level === 3) { min = 50; max = 150; }
    else if (level === 4) { min = 100; max = 500; }
    else if (level >= 5) { min = 200; max = 1000; }

    const num1 = Math.floor(Math.random() * (max - min + 1)) + min;
    const num2 = Math.floor(Math.random() * (max - min + 1)) + min;
    const op = Math.random() > 0.5 ? '+' : '-';

    let n1 = num1, n2 = num2;
    if (op === '-' && n1 < n2) [n1, n2] = [n2, n1]; // Manfiy son chiqmasligi uchun

    document.getElementById('num1').innerText = n1;
    document.getElementById('num2').innerText = n2;
    document.getElementById('operator').innerText = op;
    
    correctAnswer = op === '+' ? n1 + n2 : n1 - n2;
    currentAnswer = "";
    updateDisplay();
}

// Raqamlarni kiritish
function addNum(n) {
    if (currentAnswer.length < 4) { // 1000 gacha bo'lgani uchun 4 xona yetarli
        currentAnswer += n;
        updateDisplay();
    }
}

function clearAns() {
    currentAnswer = "";
    updateDisplay();
}

function updateDisplay() {
    document.getElementById('user-answer').innerText = currentAnswer || "?";
}

// Tekshirish mantiqi
function checkResult() {
    if (currentAnswer === "") return;

    const feedback = document.getElementById('feedback');
    const userVal = parseInt(currentAnswer);

    if (userVal === correctAnswer) {
        score += 10;
        streak++;
        feedback.innerText = "Daho! ✨";
        feedback.className = "feedback-msg correct";
        
        // Konfetti effektini ishga tushirish
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });

        speak("Barakalla Afruza!");

        // Har 3 ta to'g'ri javobda daraja oshadi
        if (streak % 3 === 0) {
            level++;
            document.getElementById('level').innerText = level;
            speak("Yangi daraja! Endi biroz qiyinroq.");
        }
        
        setTimeout(generateTask, 1500);
    } else {
        streak = 0; // Xato qilsa streak uziladi
        feedback.innerText = "O'ylab ko'r! 🤔";
        feedback.className = "feedback-msg wrong";
        speak("Xato bo'ldi");
        currentAnswer = "";
        updateDisplay();
    }

    document.getElementById('score').innerText = score;
}

// Dasturni birinchi marta ishga tushirish
window.onload = generateTask;