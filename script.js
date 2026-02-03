document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element Selectors ---
    const greetingEl = document.getElementById('greeting');
    const subtextEl = document.getElementById('subtext');
    const letterNameEl = document.getElementById('letterName');
    const shareBtn = document.getElementById('shareBtn');
    const surpriseBtn = document.getElementById('surpriseBtn');
    const brandEl = document.querySelector('.brand');
    const openBtn = document.getElementById('openBtn');

    // Modals
    const modal = document.getElementById('modal');
    const closeModal = document.getElementById('closeModal');
    const addMessageBtn = document.getElementById('addMessageBtn');
    // messageInput might be missing in new HTML if I removed it or changed it? 
    // Checking previous diff... I kept modal-actions but removed messageInput from HTML in favor of just wishText for simplicity? 
    // Actually in the HTML diff: <input id="wishText" ...> and then <button id="wishBtn"...> 
    // The "Add Message" part was removed from the surprise modal to simplify it.
    // So I should remove references to messageInput and addMessageBtn if they don't exist.
    // Wait, let's keep the code robust. if element missing, don't crash.

    // Re-checking HTML: The modal content has h2, messages-gallery, p modalMsg, input wishText, button wishBtn.
    // It DOES NOT have messageInput or addMessageBtn anymore.

    const modalTitle = document.getElementById('modalTitle');
    const cakeImg = document.querySelector('.cake');
    const wishText = document.getElementById('wishText');
    const messagesGallery = document.getElementById('messages');

    const birthdayModal = document.getElementById('birthdayModal');
    const setBdayBtn = document.getElementById('setBdayBtn');
    const closeBdayModal = document.getElementById('closeBdayModal');

    const letterModal = document.getElementById('letterModal');
    const openLetterBtn = document.getElementById('openLetterBtn');
    const closeLetter = document.getElementById('closeLetter');

    // Confetti
    const confettiSelect = document.getElementById('confettiSelect');
    const wishBtn = document.getElementById('wishBtn');
    const launchConfettiBtn = document.getElementById('launchConfettiBtn');

    // Memories
    const uploadPhotosBtn = document.getElementById('uploadPhotosBtn');
    const photoInput = document.getElementById('photoInput');
    const memoriesGrid = document.getElementById('memoriesGrid');
    const emptyState = document.getElementById('emptyState');

    // Music
    const musicControl = document.getElementById('musicControl');
    const bgMusic = document.getElementById('bgMusic');

    const duaModal = document.getElementById('duaModal');
    const duaWishText = document.getElementById('duaWishText');
    const closeDuaModal = document.getElementById('closeDuaModal');


    // Birthday Countdown
    const confirmBdayBtn = document.getElementById('confirmBdayBtn');
    const birthdayInput = document.getElementById('birthdayInput');
    const countdownDaysEl = document.getElementById('countdownDays');

    // Firebase Chat
    const firebaseSetupModal = document.getElementById('firebaseSetupModal');
    const openChatBtn = document.getElementById('openChatBtn');
    const closeChatSetupModal = document.getElementById('closeChatSetupModal');
    const usernameInput = document.getElementById('usernameInput');
    const createRoomBtn = document.getElementById('createRoomBtn');
    const joinRoomBtn = document.getElementById('joinRoomBtn');
    const joinRoomSection = document.getElementById('joinRoomSection');
    const roomCodeInput = document.getElementById('roomCodeInput');
    const confirmJoinBtn = document.getElementById('confirmJoinBtn');
    const roomInfoDisplay = document.getElementById('roomInfoDisplay');
    const displayRoomCode = document.getElementById('displayRoomCode');
    const copyRoomCodeBtn = document.getElementById('copyRoomCodeBtn');
    const startChatBtn = document.getElementById('startChatBtn');
    const chatMessages = document.getElementById('chatMessages');
    const chatInput = document.getElementById('chatInput');
    const sendChatBtn = document.getElementById('sendChatBtn');
    const toggleChat = document.getElementById('toggleChat');

    let personName = 'Friend';
    let db, chatUnsubscribe, currentRoomId, currentUser, savedMessages = [];

    // --- Initialization ---
    function initialize() {
        handleUrlParams();
        setupEventListeners();
        loadMessagesFromStorage();
        initializeFirebase();
        loadBirthdayFromStorage();
    }

    // --- Personalization ---
    function handleUrlParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const name = urlParams.get('name');
        if (name) {
            personName = name;
            greetingEl.textContent = `Happy Birthday, ${personName}!`;
            subtextEl.textContent = `A special wish just for you, ${personName}.`;
            letterNameEl.textContent = personName;
        }
    }

    // --- Event Listeners Setup ---
    function setupEventListeners() {
        // Modals
        [surpriseBtn, openBtn].forEach(btn => btn.addEventListener('click', () => toggleModal(modal, true)));
        closeModal.addEventListener('click', () => toggleModal(modal, false));

        setBdayBtn.addEventListener('click', () => toggleModal(birthdayModal, true));
        closeBdayModal.addEventListener('click', () => toggleModal(birthdayModal, false));

        openLetterBtn.addEventListener('click', () => toggleModal(letterModal, true));
        closeLetter.addEventListener('click', () => toggleModal(letterModal, false));

        openChatBtn.addEventListener('click', () => toggleModal(firebaseSetupModal, true));
        closeChatSetupModal.addEventListener('click', () => toggleModal(firebaseSetupModal, false));

        // Actions
        shareBtn.addEventListener('click', shareLink);
        wishBtn.addEventListener('click', celebrate);

        launchConfettiBtn.addEventListener('click', launchConfetti);
        confirmBdayBtn.addEventListener('click', saveBirthday);

        // Memories
        uploadPhotosBtn.addEventListener('click', () => photoInput.click());
        photoInput.addEventListener('change', handlePhotoUpload);

        closeDuaModal.addEventListener('click', () => toggleModal(duaModal, false));

        // Music
        musicControl.addEventListener('click', toggleMusic);

        // Firebase Chat UI
        createRoomBtn.addEventListener('click', createRoom);
        joinRoomBtn.addEventListener('click', () => {
            joinRoomSection.style.display = 'block';
            roomInfoDisplay.style.display = 'none';
        });
        confirmJoinBtn.addEventListener('click', joinRoom);
        copyRoomCodeBtn.addEventListener('click', copyRoomCode);
        startChatBtn.addEventListener('click', () => toggleModal(firebaseSetupModal, false));
        sendChatBtn.addEventListener('click', sendMessage);
        chatInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
        toggleChat.addEventListener('click', () => {
            const chatBody = document.querySelector('.chat-messages');
            const chatInputArea = document.querySelector('.chat-input-area');
            const isHidden = chatBody.style.display === 'none';
            chatBody.style.display = isHidden ? '' : 'none';
            chatInputArea.style.display = isHidden ? '' : 'none';
            toggleChat.textContent = isHidden ? '−' : '+';
        });
    }

    // --- Core Functions ---
    function toggleModal(modalElement, show) {
        if (!modalElement) return;
        modalElement.setAttribute('aria-hidden', !show);
    }

    function shareLink() {
        const name = prompt("Enter the birthday person's name:", personName === 'Friend' ? '' : personName);
        if (name) {
            const url = `${window.location.origin}${window.location.pathname}?name=${encodeURIComponent(name)}`;
            navigator.clipboard.writeText(url).then(() => {
                alert(`Link for ${name} copied to clipboard!`);
            });
        }
    }

    function toggleMusic() {
        if (bgMusic.paused) {
            bgMusic.play().then(() => {
                musicControl.classList.add('playing');
            }).catch(e => {
                console.log("Audio play failed (user interaction needed likely):", e);
                alert("Please interact with the page first or check permission.");
            });
        } else {
            bgMusic.pause();
            musicControl.classList.remove('playing');
        }
    }

    function celebrate() {
        const confettiColors = {
            classic: ['#FFC700', '#FF0000', '#2E3192', '#41BBC7'],
            pastel: ['#ff9a9e', '#fad0c4', '#a18cd1', '#fbc2eb'],
            gold: ['#ffd700', '#ffec80', '#f0e68c', '#fafad2']
        };
        const selectedTheme = confettiSelect.value;

        confetti({
            particleCount: 150,
            spread: 180,
            origin: { y: 0.6 },
            colors: confettiColors[selectedTheme],
            shapes: ['circle', 'star'] // Added stars for extra flair
        });

        // Close the surprise modal
        toggleModal(modal, false);

        // Get the wish text and update the Dua card
        const userWish = wishText.value.trim();
        if (userWish) {
            duaWishText.textContent = `"${userWish}"`;
        } else {
            duaWishText.textContent = '"A silent wish from the heart."';
        }

        // Open the Dua card after a short delay
        setTimeout(() => toggleModal(duaModal, true), 800);
    }

    function launchConfetti() {
        const confettiColors = {
            classic: ['#FFC700', '#FF0000', '#2E3192', '#41BBC7'],
            pastel: ['#ff9a9e', '#fad0c4', '#a18cd1', '#fbc2eb'],
            gold: ['#ffd700', '#ffec80', '#f0e68c', '#fafad2']
        };
        const selectedTheme = confettiSelect.value;

        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: confettiColors[selectedTheme]
        });
    }

    // --- Memories Logic ---
    function handlePhotoUpload(event) {
        const files = event.target.files;
        if (!files.length) return;

        if (emptyState) emptyState.style.display = 'none';

        for (const file of files) {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    // Create Polaroid Card
                    const card = document.createElement('div');
                    card.classList.add('memory-card');

                    const img = document.createElement('img');
                    img.src = e.target.result;

                    card.appendChild(img);
                    memoriesGrid.appendChild(card);
                };
                reader.readAsDataURL(file);
            }
        }
    }

    // --- Wish Messages Logic (Simplified) ---
    // We kept the gallery display logic but removed the "add message" button from UI.
    // So this is mainly for viewing existing ones if any, or if we decide to re-add the feature.
    function createMessageElement(text) {
        const messageEl = document.createElement('div');
        messageEl.classList.add('message-item');

        const textSpan = document.createElement('span');
        textSpan.textContent = text;

        const deleteBtn = document.createElement('button');
        deleteBtn.classList.add('delete-message-btn');
        deleteBtn.innerHTML = '&times;';
        deleteBtn.onclick = () => {
            const index = savedMessages.indexOf(text);
            if (index > -1) {
                savedMessages.splice(index, 1);
            }
            saveMessagesToStorage();
            messageEl.classList.add('deleting');
            messageEl.addEventListener('animationend', () => {
                messageEl.remove();
            });
        };

        messageEl.appendChild(textSpan);
        messageEl.appendChild(deleteBtn);
        return messageEl;
    }

    function saveMessagesToStorage() {
        localStorage.setItem('birthdayMessages', JSON.stringify(savedMessages));
    }

    function loadMessagesFromStorage() {
        const messages = JSON.parse(localStorage.getItem('birthdayMessages')) || [];
        savedMessages = messages;
        if (savedMessages.length > 0 && messagesGallery) {
            messagesGallery.style.display = 'flex';
            savedMessages.forEach(msg => messagesGallery.appendChild(createMessageElement(msg)));
        }
    }

    // --- Birthday Countdown Logic ---
    function saveBirthday() {
        const bdayString = birthdayInput.value;
        if (bdayString) {
            localStorage.setItem('birthday', bdayString);
            updateBirthdayDisplay(bdayString);
            toggleModal(birthdayModal, false);
        }
    }

    function loadBirthdayFromStorage() {
        const bdayString = localStorage.getItem('birthday');
        if (bdayString) {
            updateBirthdayDisplay(bdayString);
        }
    }

    function updateBirthdayDisplay(bdayString) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const birthDate = new Date(bdayString);
        birthDate.setHours(0, 0, 0, 0);

        let nextBirthday = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
        if (today > nextBirthday) {
            nextBirthday.setFullYear(today.getFullYear() + 1);
        }

        const daysUntil = Math.ceil((nextBirthday - today) / (1000 * 60 * 60 * 24));

        if (daysUntil === 0) {
            countdownDaysEl.textContent = 'Today! 🎉';
            // Auto launch confetti if it's today
            launchConfetti();
        } else {
            countdownDaysEl.textContent = `${daysUntil} days`;
        }

        document.getElementById('bdayDisplay').textContent = birthDate.toLocaleDateString();
        document.getElementById('daysDisplay').textContent = daysUntil;
        // document.getElementById('ageDisplay').textContent = ... (removed from HTML, safe to ignore or remove logic)
        document.getElementById('bdayInfo').style.display = 'block';
    }

    // --- Firebase Initialization & Chat Logic ---
    function initializeFirebase() {
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            db = firebase.firestore();
        } else {
            console.warn("Firebase is not initialized. Chat features disabled.");
            if (openChatBtn) openChatBtn.style.display = 'none';
        }
    }

    function generateRoomCode() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    async function createRoom() {
        currentUser = usernameInput.value.trim();
        if (!currentUser) {
            alert('Please enter your name.');
            return;
        }

        createRoomBtn.disabled = true;
        createRoomBtn.textContent = 'Creating...';

        const roomCode = generateRoomCode();
        currentRoomId = roomCode;

        try {
            await db.collection('chatRooms').doc(roomCode).set({
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                owner: currentUser
            });
            displayRoomCode.textContent = roomCode;
            roomInfoDisplay.style.display = 'block';
            joinRoomSection.style.display = 'none';
            listenForMessages(roomCode);
        } catch (error) {
            console.error("Error creating room: ", error);
            alert('Could not create room. Please try again.');
        } finally {
            createRoomBtn.disabled = false;
            createRoomBtn.textContent = 'Create New Room';
        }
    }

    async function joinRoom() {
        currentUser = usernameInput.value.trim();
        const roomCode = roomCodeInput.value.trim().toUpperCase();

        if (!currentUser || !roomCode) {
            alert('Please enter your name and a room code.');
            return;
        }

        try {
            const roomDoc = await db.collection('chatRooms').doc(roomCode).get();
            if (roomDoc.exists) {
                currentRoomId = roomCode;
                listenForMessages(roomCode);
                toggleModal(firebaseSetupModal, false);
            } else {
                alert('Room not found. Please check the code.');
            }
        } catch (error) {
            console.error("Error joining room: ", error);
            alert('Could not join room. Please try again.');
        }
    }

    function listenForMessages(roomId) {
        if (chatUnsubscribe) {
            chatUnsubscribe();
        }
        chatMessages.innerHTML = '';

        chatUnsubscribe = db.collection('chatRooms').doc(roomId).collection('messages')
            .orderBy('timestamp')
            .onSnapshot(snapshot => {
                snapshot.docChanges().forEach(change => {
                    if (change.type === 'added') {
                        const msg = change.doc.data();
                        displayMessage(msg.sender, msg.text, msg.sender === currentUser);
                    }
                });
            });
    }

    function displayMessage(sender, text, isAuthor) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('chat-message', isAuthor ? 'author' : 'friend');

        const senderSpan = document.createElement('span');
        senderSpan.classList.add('chat-sender');
        senderSpan.textContent = sender;

        const textP = document.createElement('p');
        textP.textContent = text;

        messageDiv.appendChild(senderSpan);
        messageDiv.appendChild(textP);
        chatMessages.appendChild(messageDiv);

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async function sendMessage() {
        const text = chatInput.value.trim();
        if (text && currentRoomId && currentUser) {
            try {
                await db.collection('chatRooms').doc(currentRoomId).collection('messages').add({
                    sender: currentUser,
                    text: text,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
                chatInput.value = '';
            } catch (error) {
                console.error("Error sending message: ", error);
                alert('Message could not be sent.');
            }
        }
    }

    function copyRoomCode() {
        navigator.clipboard.writeText(currentRoomId).then(() => {
            alert(`Room code ${currentRoomId} copied!`);
        });
    }

    // --- Run Initialization ---
    initialize();
});