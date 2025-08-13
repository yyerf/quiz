// Bio-Lab Research Quiz - Enhanced Interactive Experience
// Base question bank (never mutated; we create randomized copies)
const baseQuestions = [
    {
        question: "What is the powerhouse of the cell, responsible for ATP production?",
        options: ["Nucleus", "Ribosome", "Mitochondrion", "Chloroplast"],
        answer: "Mitochondrion",
        category: "Cell Biology"
    },
    {
        question: "Which planet in our solar system is known as the Red Planet due to iron oxide on its surface?",
        options: ["Earth", "Mars", "Jupiter", "Venus"],
        answer: "Mars",
        category: "Astronomy"
    },
    {
        question: "What is the capital of France, also known as the City of Light?",
        options: ["Berlin", "Madrid", "Paris", "Rome"],
        answer: "Paris",
        category: "Geography"
    },
    {
        question: "In DNA structure, which base pairs with Adenine (A)?",
        options: ["Guanine (G)", "Cytosine (C)", "Thymine (T)", "Uracil (U)"],
        answer: "Thymine (T)",
        category: "Molecular Biology"
    },
    {
        question: "What is the pH value of pure water at 25°C?",
        options: ["6", "7", "8", "9"],
        answer: "7",
        category: "Chemistry"
    },
    {
        question: "Which organelle is responsible for photosynthesis in plant cells?",
        options: ["Mitochondria", "Nucleus", "Chloroplast", "Vacuole"],
        answer: "Chloroplast",
        category: "Plant Biology"
    },
    {
        question: "What is the chemical symbol for gold?",
        options: ["Go", "Gd", "Au", "Ag"],
        answer: "Au",
        category: "Chemistry"
    },
    {
        question: "Which blood type is known as the universal donor?",
        options: ["A+", "B+", "AB+", "O-"],
        answer: "O-",
        category: "Medicine"
    },
    {
        question: "What is the largest organ in the human body?",
        options: ["Liver", "Brain", "Skin", "Lungs"],
        answer: "Skin",
        category: "Human Biology"
    },
    {
        question: "Which gas makes up approximately 78% of Earth's atmosphere?",
        options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Argon"],
        answer: "Nitrogen",
        category: "Earth Science"
    },
    {
        question: "What is the speed of light in a vacuum?",
        options: ["399,725,458 m/s", "300,000,000 m/s", "186,000 miles/s", "299,792,458 m/s"],
        answer: "299,792,458 m/s",
        category: "Physics"
    },
    {
        question: "Which scientist developed the theory of evolution by natural selection?",
        options: ["Charles Darwin", "Gregor Mendel", "Louis Pasteur", "Alexander Fleming"],
        answer: "Charles Darwin",
        category: "Biology"
    },
    {
        question: "What is the hardest natural substance on Earth?",
        options: ["Quartz", "Diamond", "Graphite", "Steel"],
        answer: "Diamond",
        category: "Geology"
    },
    {
        question: "Which element has the atomic number 1?",
        options: ["Helium", "Hydrogen", "Lithium", "Carbon"],
        answer: "Hydrogen",
        category: "Chemistry"
    },
    {
        question: "What is the process by which plants make their own food using sunlight?",
        options: ["Respiration", "Fermentation", "Photosynthesis", "Transpiration"],
        answer: "Photosynthesis",
        category: "Plant Biology"
    }
];

// Active (randomized) question set used for the current session
let activeQuestions = [];

// Utility: Fisher-Yates shuffle (pure)
function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

// Build a fully shuffled question set (order + options per question)
function buildRandomizedQuestions() {
    const order = shuffleArray(baseQuestions);
    return order.map(q => {
        const shuffledOptions = shuffleArray(q.options);
        return { ...q, options: shuffledOptions };
    });
}

// Quiz State
let currentQuestionIndex = 0;
let score = 0;
let isAnswered = false;
let timeStarted = Date.now();
let highScore = 0;
let settings = { theme: 'light', sound: true };
let music = { enabled: false, volume: 0.4 };
// Simple SFX (using Web Audio API for short blips)
let audioCtx;
function playTone(type = 'success') {
    if(!settings.sound) return;
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        const now = audioCtx.currentTime;
        if(type==='success') {
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.25);
        } else if(type==='error') {
            osc.frequency.setValueAtTime(180, now);
            osc.frequency.exponentialRampToValueAtTime(120, now + 0.25);
        } else {
            osc.frequency.setValueAtTime(320, now);
        }
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.25, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start();
        osc.stop(now + 0.4);
    } catch(e) { /* ignore audio errors */ }
}

// DOM Elements
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const scoreText = document.getElementById('score-text');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const quizContent = document.getElementById('quiz-content');
const resultsContainer = document.getElementById('results-container');
const finalScore = document.getElementById('final-score');
const finalScoreNum = document.getElementById('final-score-num');
const accuracyPercent = document.getElementById('accuracy-percent');
const researchGrade = document.getElementById('research-grade');
const restartBtn = document.getElementById('restart-btn');
const questionNumber = document.getElementById('question-number');
const specimenCode = document.getElementById('specimen-code');
const labTime = document.getElementById('lab-time');
const feedbackToast = document.getElementById('feedback-toast');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const soundToggle = document.getElementById('sound-toggle');
const soundIcon = document.getElementById('sound-icon');
const resetProgressBtn = document.getElementById('reset-progress');
const ariaLiveRegion = document.getElementById('aria-live-region');
const highScoreMeta = document.getElementById('persistent-high');
const musicToggle = document.getElementById('music-toggle');
const musicIcon = document.getElementById('music-icon');
const musicVolume = document.getElementById('music-volume');

// Initialize
function init() {
    loadPersistentState();
    applyTheme();
    updateLabTime();
    setInterval(updateLabTime, 1000);
    generateSpecimenCode();
    // If quiz was already finished in persisted state, show results directly
    if (activeQuestions.length && currentQuestionIndex >= activeQuestions.length) {
        showResults();
    } else {
        loadQuestion();
    }
    wireControls();
    announce('Quiz loaded. Use number or letter keys to answer.');
}

// Persistent State
function loadPersistentState() {
    try {
    const saved = JSON.parse(localStorage.getItem('quizState_v1')) || {};
        if(saved.activeQuestions && Array.isArray(saved.activeQuestions) && saved.activeQuestions.length) {
            activeQuestions = saved.activeQuestions;
        }
        if(!activeQuestions.length) {
            activeQuestions = buildRandomizedQuestions();
        }
        if(Number.isInteger(saved.currentQuestionIndex) && saved.currentQuestionIndex < activeQuestions.length) {
            currentQuestionIndex = saved.currentQuestionIndex;
        }
        if(Number.isInteger(saved.score)) { score = saved.score; }
        if(saved.timeStarted) { timeStarted = saved.timeStarted; }
        highScore = saved.highScore || 0;
    settings = saved.settings || settings;
    music = saved.music || music;
        scoreText.textContent = score;
        updateHighScoreMeta();
        if(settings.theme==='dark') document.body.classList.add('dark');
    } catch(e) { /* ignore */ }
}

function savePersistentState() {
    try {
        const data = {
            currentQuestionIndex, score, timeStarted, highScore, settings, music, activeQuestions
        };
        localStorage.setItem('quizState_v1', JSON.stringify(data));
    } catch(e) { /* ignore */ }
}

function updateHighScoreMeta() {
    if(!highScoreMeta) return;
    highScoreMeta.textContent = highScore ? `HIGH:${highScore}` : '';
}

function wireControls() {
    if(themeToggle) {
        themeToggle.addEventListener('click', () => {
            settings.theme = settings.theme === 'dark' ? 'light':'dark';
            applyTheme();
            themeToggle.setAttribute('aria-pressed', settings.theme==='dark');
            savePersistentState();
        });
        themeToggle.setAttribute('aria-pressed', settings.theme==='dark');
    }
    if(soundToggle) {
        soundToggle.addEventListener('click', () => {
            settings.sound = !settings.sound;
            soundToggle.setAttribute('aria-pressed', settings.sound);
            soundIcon.textContent = settings.sound ? '🔊':'🔇';
            savePersistentState();
        });
        soundToggle.setAttribute('aria-pressed', settings.sound);
        soundIcon.textContent = settings.sound ? '🔊':'🔇';
    }
    if(resetProgressBtn) {
        resetProgressBtn.addEventListener('click', () => {
            localStorage.removeItem('quizState_v1');
            highScore = 0; score = 0; currentQuestionIndex = 0; timeStarted = Date.now();
            scoreText.textContent = '0';
            updateHighScoreMeta();
            loadQuestion();
            announce('Progress reset.');
        });
    }
    if(musicToggle) {
        musicToggle.addEventListener('click', () => {
            music.enabled = !music.enabled;
            musicToggle.setAttribute('aria-pressed', music.enabled);
            musicIcon.textContent = music.enabled ? '⏸️':'🎵';
            if(music.enabled) startAmbientMusic(); else stopAmbientMusic();
            savePersistentState();
        });
        musicToggle.setAttribute('aria-pressed', music.enabled);
        musicIcon.textContent = music.enabled ? '⏸️':'🎵';
    }
    if(musicVolume) {
        musicVolume.value = music.volume;
        musicVolume.addEventListener('input', () => {
            music.volume = parseFloat(musicVolume.value);
            updateAmbientVolume();
            savePersistentState();
        });
    }
    if(music.enabled) { startAmbientMusic(); }
}

function applyTheme() {
    if(settings.theme==='dark') {
        document.body.classList.add('dark');
        themeIcon.textContent = '☀️';
    } else {
        document.body.classList.remove('dark');
        themeIcon.textContent = '🌙';
    }
}

function announce(msg) {
    if(ariaLiveRegion) {
        ariaLiveRegion.textContent = '';
        setTimeout(()=> ariaLiveRegion.textContent = msg, 50);
    }
}

// Update Lab Time
function updateLabTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    if (labTime) {
        labTime.textContent = `${timeString} UTC`;
    }
}

// Generate Random Specimen Code
function generateSpecimenCode() {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    let code = 'QUIZ-';
    for (let i = 0; i < 3; i++) {
        code += letters.charAt(Math.floor(Math.random() * letters.length));
    }
    code += '-';
    for (let i = 0; i < 3; i++) {
        code += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }
    specimenCode.textContent = code;
}

// Load Question with Animation
function loadQuestion() {
    if (!activeQuestions.length) {
        activeQuestions = buildRandomizedQuestions();
    }
    if (currentQuestionIndex >= activeQuestions.length) {
        showResults();
        return;
    }

    const currentQuestion = activeQuestions[currentQuestionIndex];
    isAnswered = false;
    
    // Update question info
    questionNumber.textContent = currentQuestionIndex + 1;
    
    // Animate question text change
    questionText.style.opacity = '0';
    questionText.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        questionText.textContent = currentQuestion.question;
        questionText.style.opacity = '1';
        questionText.style.transform = 'translateY(0)';
    }, 300);

    // Clear and rebuild options
    optionsContainer.innerHTML = '';
    
    const optionLabels = ['A', 'B', 'C', 'D'];
    
    currentQuestion.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'option-button';
    button.setAttribute('role','button');
    button.setAttribute('tabindex','0');
    button.setAttribute('aria-label', `Option ${index+1}: ${option}`);
        button.innerHTML = `
            <span class="option-letter">${optionLabels[index]}</span>
            <span class="option-text">${option}</span>
        `;
        
        button.addEventListener('click', () => {
            if (!isAnswered) {
                checkAnswer(option, button);
            }
        });
        
        // Add stagger animation
        button.style.opacity = '0';
        button.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            button.style.transition = 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            button.style.opacity = '1';
            button.style.transform = 'translateY(0)';
        }, 400 + (index * 100));
        
        optionsContainer.appendChild(button);
    });

    updateProgress();
    savePersistentState();
}

// Check Answer with Enhanced Feedback
function checkAnswer(selectedOption, selectedButton) {
    if (isAnswered) return;
    
    isAnswered = true;
    const correctAnswer = activeQuestions[currentQuestionIndex].answer;
    const lastQuestion = currentQuestionIndex === activeQuestions.length - 1;
    const isCorrect = selectedOption === correctAnswer;
    const allButtons = optionsContainer.querySelectorAll('.option-button');
    
    // Disable all buttons and show correct/incorrect states
    allButtons.forEach(button => {
        const buttonText = button.querySelector('.option-text').textContent;
        button.style.pointerEvents = 'none';
        
        if (buttonText === correctAnswer) {
            button.classList.add('correct');
        } else if (button === selectedButton && !isCorrect) {
            button.classList.add('incorrect');
        }
    });
    
    // Update score and show feedback
    if (isCorrect) {
        score++;
        scoreText.textContent = score;
    showFeedbackToast('Excellent! Correct answer!', 'success');
    playTone('success');
        
        // Add score animation
        const scoreElement = document.querySelector('.score-value');
        scoreElement.style.transform = 'scale(1.2)';
        scoreElement.style.color = '#10b981';
        setTimeout(() => {
            scoreElement.style.transform = 'scale(1)';
            scoreElement.style.color = '';
        }, 400);
    } else {
    showFeedbackToast(`Incorrect. The answer is: ${correctAnswer}`, 'error');
        playTone('error');
    }
    savePersistentState();
    
    // Decide navigation timing
    const advanceDelay = lastQuestion ? 1500 : 2500; // shorter delay on last for faster results
    console.log('checkAnswer end', { lastQuestion, currentQuestionIndex, totalQuestions: activeQuestions.length });
    setTimeout(() => {
        if (lastQuestion) {
            console.log('Processing last question');
            // Move to completion state
            currentQuestionIndex++; // Move to end state
            updateProgress(); // This will show 100%
            savePersistentState();
            // Force show results immediately
            setTimeout(() => {
                console.log('Calling showResults');
                showResults();
            }, 100);
        } else {
            currentQuestionIndex++;
            loadQuestion();
        }
    }, advanceDelay);
}

// Show Feedback Toast
function showFeedbackToast(message, type) {
    const toastIcon = feedbackToast.querySelector('.toast-icon');
    const toastMessage = feedbackToast.querySelector('.toast-message');
    
    toastIcon.textContent = type === 'success' ? '✅' : '❌';
    toastMessage.textContent = message;
    
    feedbackToast.style.borderLeftColor = type === 'success' ? '#10b981' : '#ef4444';
    feedbackToast.classList.add('show');
    
    setTimeout(() => {
        feedbackToast.classList.remove('show');
    }, 3000);
}

// Update Progress with Animation
function updateProgress() {
    // Show progress based on questions answered, not current question index
    const questionsAnswered = currentQuestionIndex;
    const progressPercentage = (questionsAnswered / activeQuestions.length) * 100;
    
    progressBar.style.width = `${progressPercentage}%`;
    progressText.textContent = `${Math.round(progressPercentage)}%`;
    
    // Add completion animation when at 100%
    if (progressPercentage === 100) {
        setTimeout(() => {
            progressBar.style.background = 'linear-gradient(90deg, #10b981, #059669)';
            progressBar.style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.5)';
        }, 500);
    }
}

// Calculate Research Grade
function calculateGrade(percentage) {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    return 'F';
}

// Get Performance Message
function getPerformanceMessage(score, total) {
    const percentage = (score / total) * 100;
    
    if (percentage === 100) {
        return "🎉 Perfect Score! Outstanding research performance! You've demonstrated exceptional knowledge across all scientific domains.";
    } else if (percentage >= 80) {
        return "🌟 Excellent Work! Your research skills are impressive. You show strong understanding of scientific principles.";
    } else if (percentage >= 60) {
        return "👍 Good Performance! Solid foundation with room for improvement. Continue your research endeavors!";
    } else {
        return "📚 Keep Learning! Science is a journey of discovery. Review the concepts and try again to strengthen your knowledge.";
    }
}

// Show Results with Enhanced Animation
function showResults() {
    console.log('showResults called', { score, activeQuestions: activeQuestions.length, currentQuestionIndex });
    const percentage = Math.round((score / activeQuestions.length) * 100);
    const grade = calculateGrade(percentage);
    const message = getPerformanceMessage(score, activeQuestions.length);
    const duration = Math.round((Date.now() - timeStarted) / 1000);
    playTone('end');
    
    // Update results content
    finalScoreNum.textContent = score;
    accuracyPercent.textContent = `${percentage}%`;
    researchGrade.textContent = grade;
    finalScore.textContent = message;
    announce(`Quiz complete. Score ${score} of ${activeQuestions.length}. Grade ${grade}.`);

    if(score > highScore) { highScore = score; updateHighScoreMeta(); }
    savePersistentState();
    
    // Add completion time
    const completionTime = document.createElement('div');
    completionTime.className = 'completion-time';
    completionTime.style.cssText = `
        margin-top: 1rem;
        padding: 1rem;
        background: rgba(74, 158, 255, 0.1);
        border-radius: 8px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.9rem;
        color: #64748b;
    `;
    completionTime.innerHTML = `⏱️ Research Duration: ${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')}`;
    
    // Hide quiz content and show results
    quizContent.style.opacity = '0';
    quizContent.style.transform = 'translateY(-20px)';
    
    setTimeout(() => {
        quizContent.style.display = 'none';
        resultsContainer.style.display = 'block';
        resultsContainer.appendChild(completionTime);
        
        // Trigger confetti for perfect score
        if (percentage === 100) {
            createConfetti();
        }
        
        setTimeout(() => {
            resultsContainer.style.opacity = '1';
            resultsContainer.style.transform = 'translateY(0)';
        }, 100);
    }, 300);
}

// Create Confetti Animation
function createConfetti() {
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            top: -10px;
            left: ${Math.random() * 100}%;
            width: 10px;
            height: 10px;
            background: ${['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b'][Math.floor(Math.random() * 5)]};
            z-index: 1000;
            animation: confettiFall 3s linear forwards;
        `;
        document.body.appendChild(confetti);
        
        setTimeout(() => {
            confetti.remove();
        }, 3000);
    }
}

// Add confetti animation CSS
const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
    @keyframes confettiFall {
        to {
            transform: translateY(100vh) rotate(360deg);
        }
    }
`;
document.head.appendChild(confettiStyle);

// Restart Quiz
restartBtn.addEventListener('click', () => {
    // Reset state
    currentQuestionIndex = 0;
    score = 0;
    isAnswered = false;
    timeStarted = Date.now();
    activeQuestions = buildRandomizedQuestions();
    savePersistentState();
    
    // Reset UI
    scoreText.textContent = '0';
    progressBar.style.width = '0%';
    progressBar.style.background = '';
    progressBar.style.boxShadow = '';
    progressText.textContent = '0%';
    
    // Generate new specimen code
    generateSpecimenCode();
    
    // Hide results and show quiz
    resultsContainer.style.opacity = '0';
    resultsContainer.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        resultsContainer.style.display = 'none';
        
        // Remove completion time if it exists
        const completionTime = document.querySelector('.completion-time');
        if (completionTime) {
            completionTime.remove();
        }
        
        quizContent.style.display = 'block';
        setTimeout(() => {
            quizContent.style.opacity = '1';
            quizContent.style.transform = 'translateY(0)';
            loadQuestion();
        }, 100);
    }, 300);
});

// Add smooth transitions to question text
questionText.style.transition = 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';

// Add keyboard navigation
document.addEventListener('keydown', (e) => {
    if (isAnswered) return;
    
    const optionButtons = document.querySelectorAll('.option-button');
    const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 };
    const key = e.key.toLowerCase();
    
    if (keyMap.hasOwnProperty(key) && optionButtons[keyMap[key]]) {
        optionButtons[keyMap[key]].click();
    }
});

// Persist on unload
window.addEventListener('beforeunload', savePersistentState);

// Background Ambient Music (procedural gentle synth loop)
let ambientNodes = { interval: null, gains: [], delay: null, chords: null, chordIndex: 0 };
function startAmbientMusic() {
    if(!settings.sound) return;
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    stopAmbientMusic();

    // Root A minor (natural) scale frequencies (A, B, C, D, E, F, G)
    const A4 = 440; // Reference
    const semitone = Math.pow(2, 1/12);
    const note = n => A4 * Math.pow(semitone, n); // relative semitones from A4
    const scale = [0, 2, 3, 5, 7, 8, 10].map(note); // A B C D E F G

    // Diatonic chord progression (Am - F - C - G  : i - VI - III - VII)
    const progressionDegrees = [0, 5, 2, 6];
    ambientNodes.chords = progressionDegrees.map(d => buildChordFrequencies(scale, d));
    ambientNodes.chordIndex = 0;

    // Master gain & subtle delay for shimmer
    const rootGain = audioCtx.createGain();
    rootGain.gain.value = music.volume * 0.5;
    const delay = audioCtx.createDelay(5.0);
    delay.delayTime.value = 0.35;
    const feedback = audioCtx.createGain();
    feedback.gain.value = 0.25;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;
    delay.connect(feedback).connect(delay);
    rootGain.connect(filter).connect(audioCtx.destination);
    rootGain.connect(delay); // send to delay
    ambientNodes.gains = [rootGain];
    ambientNodes.delay = delay;

    function scheduleNextChord() {
        if(!music.enabled) return;
        const now = audioCtx.currentTime;
        const chord = ambientNodes.chords[ambientNodes.chordIndex];
        ambientNodes.chordIndex = (ambientNodes.chordIndex + 1) % ambientNodes.chords.length;
        scheduleChord(chord, now, rootGain);
    }
    scheduleNextChord();
    ambientNodes.interval = setInterval(scheduleNextChord, 6000); // 6s per chord
}

function buildChordFrequencies(scale, degreeIdx) {
    // Triad + added 9th style pad (root, third, fifth, ninth)
    const get = i => scale[i % scale.length] * Math.pow(2, Math.floor(i / scale.length));
    const root = get(degreeIdx);
    const third = get(degreeIdx + 2); // diatonic third
    const fifth = get(degreeIdx + 4);
    const ninth = get(degreeIdx + 8); // add9
    return [root, third, fifth, ninth];
}

function scheduleChord(frequencies, startTime, dest) {
    frequencies.forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const detune = (Math.random() * 4 - 2); // slight detune
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f / 2, startTime); // shift down an octave for warmth
        osc.detune.setValueAtTime(detune, startTime);
        // Envelope
        const attack = 1.2;
        const hold = 3.2;
        const release = 2.2;
        gain.gain.setValueAtTime(0.0001, startTime + i*0.15);
        gain.gain.exponentialRampToValueAtTime(0.18 / (i+1), startTime + i*0.15 + attack);
        gain.gain.setTargetAtTime(0.10 / (i+1), startTime + i*0.15 + attack, 2.0);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + i*0.15 + attack + hold + release);
        osc.connect(gain).connect(dest);
        osc.start(startTime + i*0.15);
        osc.stop(startTime + i*0.15 + attack + hold + release + 0.5);
    });
}
function stopAmbientMusic() {
    if(ambientNodes.interval) clearInterval(ambientNodes.interval);
    ambientNodes.interval = null;
}
function updateAmbientVolume() {
    if(!audioCtx) return;
    // root gain is ambientNodes.gains[0]
    if(ambientNodes.gains[0]) ambientNodes.gains[0].gain.value = music.volume * 0.4;
}

// Initialize the application
init();