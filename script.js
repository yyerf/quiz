// Bio-Lab Research Quiz - Enhanced Interactive Experience
const questions = [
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
    }
];

// Quiz State
let currentQuestionIndex = 0;
let score = 0;
let isAnswered = false;
let timeStarted = Date.now();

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

// Initialize
function init() {
    updateLabTime();
    setInterval(updateLabTime, 1000);
    generateSpecimenCode();
    loadQuestion();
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
    if (currentQuestionIndex >= questions.length) {
        showResults();
        return;
    }

    const currentQuestion = questions[currentQuestionIndex];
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
}

// Check Answer with Enhanced Feedback
function checkAnswer(selectedOption, selectedButton) {
    if (isAnswered) return;
    
    isAnswered = true;
    const correctAnswer = questions[currentQuestionIndex].answer;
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
        showFeedbackToast('✅ Excellent! Correct answer!', 'success');
        
        // Add score animation
        const scoreElement = document.querySelector('.score-value');
        scoreElement.style.transform = 'scale(1.2)';
        scoreElement.style.color = '#10b981';
        setTimeout(() => {
            scoreElement.style.transform = 'scale(1)';
            scoreElement.style.color = '';
        }, 400);
    } else {
        showFeedbackToast(`❌ Incorrect. The answer is: ${correctAnswer}`, 'error');
    }
    
    // Move to next question after delay
    setTimeout(() => {
        currentQuestionIndex++;
        loadQuestion();
    }, 2500);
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
    const progressPercentage = (currentQuestionIndex / questions.length) * 100;
    const nextProgressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100;
    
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
    const percentage = Math.round((score / questions.length) * 100);
    const grade = calculateGrade(percentage);
    const message = getPerformanceMessage(score, questions.length);
    const duration = Math.round((Date.now() - timeStarted) / 1000);
    
    // Update results content
    finalScoreNum.textContent = score;
    accuracyPercent.textContent = `${percentage}%`;
    researchGrade.textContent = grade;
    finalScore.textContent = message;
    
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

// Initialize the application
init();