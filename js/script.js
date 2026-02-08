
document.addEventListener('DOMContentLoaded', () => {
    
    // --- EXERCISE 1: CAROUSEL LOGIC ---
    const carousel = document.getElementById('carousel');
    if (carousel) {
        let currentIndex = 0;
        const track = document.querySelector('.carousel-track');
        const slides = document.querySelectorAll('.carousel-slide');
        const indicatorsContainer = document.getElementById('indicators');
        const totalSlides = slides.length;
        let autoSlideInterval;

        // Create Indicators
        slides.forEach((_, index) => {
            const dot = document.createElement('div');
            dot.classList.add('indicator');
            if (index === 0) dot.classList.add('active');
            dot.addEventListener('click', () => goToSlide(index));
            indicatorsContainer.appendChild(dot);
        });

        const indicators = document.querySelectorAll('.indicator');

        function updateCarousel() {
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
            indicators.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentIndex);
            });
        }

        function goToSlide(index) {
            currentIndex = index;
            // Loop logic
            if (currentIndex < 0) {
                currentIndex = totalSlides - 1;
            } else if (currentIndex >= totalSlides) {
                currentIndex = 0;
            }
            updateCarousel();
            resetInterval();
        }

        function nextSlide() {
            goToSlide(currentIndex + 1);
        }

        function prevSlide() {
            goToSlide(currentIndex - 1);
        }

        function startInterval() {
            autoSlideInterval = setInterval(nextSlide, 3000); // 3 seconds
        }

        function resetInterval() {
            clearInterval(autoSlideInterval);
            startInterval();
        }

        document.getElementById('prevBtn').addEventListener('click', prevSlide);
        document.getElementById('nextBtn').addEventListener('click', nextSlide);

        // Pause on hover
        carousel.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
        carousel.addEventListener('mouseleave', startInterval);

        // Responsive handling (resize event optional but transform % handles most)
        window.addEventListener('resize', updateCarousel);

        // Initialize
        startInterval();
    }


    // --- EXERCISE 2: TODO LIST LOGIC ---
    const todoList = document.getElementById('taskList');
    if (todoList) {
        const todoInput = document.getElementById('todoInput');
        const addBtn = document.getElementById('addTodoBtn');
        const taskCount = document.getElementById('taskCount');
        
        let tasks = JSON.parse(localStorage.getItem('todo_tasks_704')) || [];

        function saveParams() {
            localStorage.setItem('todo_tasks_704', JSON.stringify(tasks));
            renderTasks();
        }

        function renderTasks() {
            todoList.innerHTML = '';
            tasks.forEach((task, index) => {
                const item = document.createElement('div');
                item.className = 'todo-item';
                // Using Grid layout for item
                item.innerHTML = `
                    <div class="todo-text" contenteditable="${task.isEditing ? 'true' : 'false'}" 
                         style="${task.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">
                        ${task.text}
                    </div>
                    <div class="todo-actions">
                        <button class="btn-edit" onclick="toggleEdit(${index})">${task.isEditing ? 'Lưu' : 'Sửa'}</button>
                        <button class="btn-delete" onclick="deleteTask(${index})">Xóa</button>
                    </div>
                    <div class="todo-check" style="justify-self: end;">
                        <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleComplete(${index})" 
                               style="width: 20px; height: 20px; cursor: pointer;">
                    </div>
                `;
                
                // Add event listener for contenteditable enter key
                const textDiv = item.querySelector('.todo-text');
                if (task.isEditing) {
                    textDiv.focus(); 
                    // Place cursor at end
                    const range = document.createRange();
                    const sel = window.getSelection();
                    range.selectNodeContents(textDiv);
                    range.collapse(false);
                    sel.removeAllRanges();
                    sel.addRange(range);
                    
                    textDiv.addEventListener('blur', () => saveEdit(index, textDiv.innerText));
                    textDiv.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            saveEdit(index, textDiv.innerText);
                        }
                    });
                }

                todoList.appendChild(item);
            });
            taskCount.innerText = `Tổng số: ${tasks.length} công việc`;
        }

        window.toggleComplete = (index) => {
            tasks[index].completed = !tasks[index].completed;
            saveParams();
        };

        window.deleteTask = (index) => {
            if (confirm('Bạn có chắc muốn xóa công việc này?')) {
                tasks.splice(index, 1);
                saveParams();
            }
        };

        window.toggleEdit = (index) => {
            if (tasks[index].isEditing) {
                // If currently editing, we save (handled by blur/enter normally, but button click too)
                // But the blur event might fire first. Let's just toggle state and re-render to input mode.
                // Actually if we click 'Lưu', we want to save.
                // The blur handler usually saves. 
                // Let's keep it simple: toggle editing mode state.
                tasks[index].isEditing = false;
            } else {
                tasks.forEach(t => t.isEditing = false); // Close others
                tasks[index].isEditing = true;
            }
            saveParams();
        };

        window.saveEdit = (index, newText) => {
            tasks[index].text = newText.trim();
            tasks[index].isEditing = false;
            saveParams();
        };

        function addTask() {
            const text = todoInput.value.trim();
            if (text) {
                tasks.push({ text, completed: false, isEditing: false });
                todoInput.value = '';
                saveParams();
            } else {
                alert('Vui lòng nhập nội dung công việc!');
            }
        }

        addBtn.addEventListener('click', addTask);
        todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTask();
        });

        renderTasks();
    }


    // --- EXERCISE 3: GUESS GAME LOGIC ---
    const gameContainer = document.querySelector('.game-container');
    if (gameContainer) {
        let secretNumber = Math.floor(Math.random() * 100) + 1;
        let attempts = 0;
        const guessInput = document.getElementById('guessInput');
        const guessBtn = document.getElementById('guessBtn');
        const resultText = document.getElementById('guessResult');
        const attemptsDisplay = document.getElementById('attemptValue');
        const restartBtn = document.getElementById('restartBtn');
        const fireworkContainer = document.getElementById('fireworks');

        function checkGuess() {
            const userGuess = parseInt(guessInput.value);
            if (isNaN(userGuess) || userGuess < 1 || userGuess > 100) {
                resultText.textContent = "Vui lòng nhập số hợp lệ từ 1 đến 100!";
                resultText.className = "game-feedback result-wrong";
                return;
            }

            attempts++;
            attemptsDisplay.textContent = attempts;

            if (userGuess === secretNumber) {
                resultText.textContent = `Chính xác! Số bí mật là ${secretNumber}.`;
                resultText.className = "game-feedback result-correct";
                guessBtn.disabled = true;
                guessInput.disabled = true;
                restartBtn.style.display = 'inline-block';
                launchFireworks();
            } else if (userGuess < secretNumber) {
                resultText.textContent = "Thấp hơn chút rồi! Thử số lớn hơn xem.";
                resultText.className = "game-feedback";
            } else {
                resultText.textContent = "Cao quá! Thử số nhỏ hơn chút.";
                resultText.className = "game-feedback";
            }
            
            guessInput.value = '';
            guessInput.focus();
        }

        function launchFireworks() {
            // Create 20 fireworks
            for(let i=0; i<20; i++) {
                setTimeout(() => {
                    const fw = document.createElement('div');
                    fw.classList.add('firework');
                    // Random position
                    const left = Math.random() * 100 + '%';
                    const top = Math.random() * 100 + '%';
                    fw.style.left = left;
                    fw.style.top = top;
                    // Random color via filter or CSS var? simpler to stick to CSS keyframes colors
                    // But we can add it to container
                    fireworkContainer.appendChild(fw);
                    
                    // Remove after animation
                    setTimeout(() => fw.remove(), 1000);
                }, i * 100);
            }
        }

        function resetGame() {
            secretNumber = Math.floor(Math.random() * 100) + 1;
            attempts = 0;
            attemptsDisplay.textContent = attempts;
            resultText.textContent = '';
            resultText.className = "game-feedback";
            guessBtn.disabled = false;
            guessInput.disabled = false;
            guessInput.value = '';
            restartBtn.style.display = 'none';
        }

        guessBtn.addEventListener('click', checkGuess);
        guessInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') checkGuess();
        });
        restartBtn.addEventListener('click', resetGame);
    }
});
