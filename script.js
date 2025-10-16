// --- Data Structures (Queue Class) ---
class Queue {
    constructor() {
        this.items = [];
    }
    enqueue(element) {
        this.items.push(element);
    }
    dequeue() {
        if (this.isEmpty()) return "Underflow";
        return this.items.shift();
    }
    isEmpty() {
        return this.items.length === 0;
    }
    size() {
        return this.items.length;
    }
    getQueue() {
        return this.items;
    }
}

const sholayWaitingList = new Queue(); 

// --- Core Movie Data ---
const movieData = [
    {
        id: 'dangal',
        name: "Dangal (2016)",
        price: 15,
        tags: ["Biography", "Drama", "Sport", "Inspirational"], 
        seats: [
            [0, 0, 1, 1, 0, 0, 0, 0], 
            [0, 0, 0, 0, 0, 0, 0, 0],
            [1, 1, 0, 0, 0, 0, 1, 1],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 1, 1, 0, 0]
        ]
    },
    {
        id: 'lagaan',
        name: "Lagaan (2001)",
        price: 12,
        tags: ["Sport", "Musical", "Period", "Epic"], 
        seats: [
            [0, 0, 0, 0, 0, 0, 0, 0],
            [1, 1, 1, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 1, 1, 1, 1, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0]
        ]
    },
    {
        id: 'sholay',
        name: "Sholay (1975)",
        price: 10,
        tags: ["Action", "Adventure", "Classic", "Dacoit"], 
        // All seats are occupied (1) to trigger the Waiting List feature
        seats: [
            [1, 1, 1, 1, 1, 1, 1, 1],
            [1, 1, 1, 1, 1, 1, 1, 1],
            [1, 1, 1, 1, 1, 1, 1, 1],
            [1, 1, 1, 1, 1, 1, 1, 1],
            [1, 1, 1, 1, 1, 1, 1, 1],
            [1, 1, 1, 1, 1, 1, 1, 1]
        ]
    },
    {
        id: 'gullyboy',
        name: "Gully Boy (2019)",
        price: 14,
        tags: ["Musical", "Drama", "Inspirational", "Social"],
        seats: [
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 1, 1, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 1, 1, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0]
        ]
    },
    {
        id: 'jodhaakbar',
        name: "Jodhaa Akbar (2008)",
        price: 16,
        tags: ["Romance", "History", "Period", "Epic"], 
        seats: [
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [1, 1, 1, 1, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0]
        ]
    }
];

// --- DOM Elements ---
const movieSelect = document.getElementById('movie');
const seatMap = document.querySelector('.seat-map');
const count = document.getElementById('count');
const total = document.getElementById('total');
const suggestionsContainer = document.getElementById('suggestions');
const confirmButton = document.getElementById('confirmBtn');

// New status message element setup
const statusMessage = document.createElement('p');
statusMessage.classList.add('text');
const refElement = document.querySelector('.suggestion-container');
if (refElement) {
    document.querySelector('body').insertBefore(statusMessage, refElement);
} else {
    document.querySelector('body').appendChild(statusMessage);
}


// --- State Variables ---
let ticketPrice = 0;
let selectedSeatsIndices = []; 


// --- Core Functions ---

function populateMovies() {
    movieData.forEach(movie => {
        const option = document.createElement('option');
        option.value = movie.id;
        option.textContent = `${movie.name} ($${movie.price})`;
        movieSelect.appendChild(option);
    });
}

function renderSeats(movie) {
    seatMap.innerHTML = ''; // Clear the container
    
    // Flatten the 2D array (e.g., [[0,0], [1,1]] -> [0, 0, 1, 1])
    const flatSeats = movie.seats.flat(); 

    flatSeats.forEach((status, index) => {
        const seat = document.createElement('div');
        seat.classList.add('seat');
        
        if (status === 1) {
            seat.classList.add('occupied');
        } 
        
        // Restore selected state from saved data
        if (selectedSeatsIndices.includes(index)) {
             seat.classList.add('selected');
        }

        seat.dataset.index = index; 
        seatMap.appendChild(seat); // Append the seat
    });
}

function updateSelectedCount() {
    const selectedSeats = document.querySelectorAll('.seat-map .seat.selected');
    
    selectedSeatsIndices = Array.from(selectedSeats).map(seat => parseInt(seat.dataset.index));

    const selectedSeatsCount = selectedSeats.length;
    const totalPrice = selectedSeatsCount * ticketPrice;

    count.textContent = selectedSeatsCount;
    total.textContent = totalPrice;

    // Enable/disable the Confirm button
    confirmButton.disabled = selectedSeatsCount === 0;

    localStorage.setItem('selectedSeatsIndices', JSON.stringify(selectedSeatsIndices));
    localStorage.setItem('selectedMovieId', movieSelect.value);
}

function confirmSeats() {
    if (selectedSeatsIndices.length === 0) {
        alert("Please select at least one seat before confirming.");
        return;
    }

    const confirmation = confirm(`Confirm booking for ${selectedSeatsIndices.length} seats totaling $${total.textContent}?`);

    if (confirmation) {
        const selectedMovieId = movieSelect.value;
        const currentMovie = movieData.find(m => m.id === selectedMovieId);
        
        // Assuming 8 columns per row (must match data structure)
        const numColumns = 8; 
        
        selectedSeatsIndices.forEach(flatIndex => {
            const row = Math.floor(flatIndex / numColumns);
            const col = flatIndex % numColumns;

            // Permanently mark the seat as occupied (1) in the movieData structure
            if (currentMovie.seats[row] && currentMovie.seats[row][col] === 0) {
                currentMovie.seats[row][col] = 1;
            }
        });
        
        // Clear the selected seats state (reset for the next selection)
        selectedSeatsIndices = [];
        
        // Re-render the app to show the seats as permanently occupied
        updateAppViews(selectedMovieId);

        alert(`Booking successful! ${count.textContent} seats are now reserved.`);
    }
}


// --- Recommendation Logic (same as before) ---

function getSuggestions(selectedMovieId) {
    const selectedMovie = movieData.find(m => m.id === selectedMovieId);
    if (!selectedMovie) return [];

    const selectedTags = selectedMovie.tags;
    
    const movieScores = movieData
        .filter(movie => movie.id !== selectedMovieId) 
        .map(movie => {
            let score = 0;
            movie.tags.forEach(tag => {
                if (selectedTags.includes(tag)) {
                    score++;
                }
            });

            return {
                ...movie,
                similarityScore: score,
            };
        });

    const recommendations = movieScores
        .filter(movie => movie.similarityScore > 0)
        .sort((a, b) => b.similarityScore - a.similarityScore); 

    return recommendations.slice(0, 3); 
}

function renderSuggestions(recommendations) {
    suggestionsContainer.innerHTML = '';

    if (recommendations.length === 0) {
        suggestionsContainer.innerHTML = '<p style="color:#aaa;">No related movies available based on tags.</p>';
        return;
    }

    recommendations.forEach(movie => {
        const movieDiv = document.createElement('div');
        movieDiv.classList.add('suggested-movie');
        
        const tagList = movie.tags.join(', ');
        
        movieDiv.innerHTML = `
            <h4>${movie.name} (${movie.similarityScore} tags match)</h4>
            <small>Tags: ${tagList}</small>
            <small>Price: $${movie.price}</small>
        `;
        suggestionsContainer.appendChild(movieDiv);
    });
}

// --- Queue Management Logic (FIFO) ---

function manageWaitingList(movieId) {
    statusMessage.innerHTML = '';
    
    if (movieId === 'sholay') {
        const currentMovie = movieData.find(m => m.id === 'sholay');
        const availableSeats = currentMovie.seats.flat().filter(s => s === 0).length;
        
        if (availableSeats === 0) {
            statusMessage.innerHTML = 
                `<span style="color:red; font-weight:bold;">${currentMovie.name} is FULLY BOOKED!</span> 
                 <button id="joinQueueBtn" style="margin-left: 10px;">Join Waiting List</button>`;

            document.getElementById('joinQueueBtn').onclick = () => {
                const userName = prompt("Enter your name to join the waitlist (FIFO):");
                if (userName) {
                    sholayWaitingList.enqueue(userName);
                    alert(`✅ ${userName} added to the waiting list! You are #${sholayWaitingList.size()} in line.`);
                    updateWaitingListStatus();
                }
            };
        } else if (sholayWaitingList.size() > 0) {
            statusMessage.innerHTML = 
                `<span style="color:yellowgreen; font-weight:bold;">A seat is open! ${availableSeats} available.</span> 
                 <button id="notifyFrontBtn" style="margin-left: 10px;">Notify First User</button>`;
            
            document.getElementById('notifyFrontBtn').onclick = () => {
                const nextUser = sholayWaitingList.dequeue();
                if (nextUser && nextUser !== "Underflow") {
                    alert(`🔔 First in queue, ${nextUser}, has been notified of the open seat!`);
                    updateWaitingListStatus();
                }
            };
        }
    }
    updateWaitingListStatus();
}

function updateWaitingListStatus() {
    const queueList = sholayWaitingList.getQueue();
    let queueHtml = '';

    if (queueList.length > 0) {
        const currentMessage = statusMessage.innerHTML.split('<span style="display:block')[0];
        queueHtml = `<span style="display:block; margin-top:10px; color:#aaa;">Waiting Queue (${queueList.length} people): 
                     ${queueList.join(' → ')}</span>`;
        
        if (movieSelect.value === 'sholay') {
            statusMessage.innerHTML = currentMessage + queueHtml;
        } else {
            statusMessage.innerHTML = queueHtml;
        }
    } else if (movieSelect.value !== 'sholay') {
        statusMessage.innerHTML = '';
    }
}


function updateAppViews(selectedMovieId) {
    const currentMovie = movieData.find(m => m.id === selectedMovieId);
    
    // 1. Update Seating and Total 
    renderSeats(currentMovie);
    updateSelectedCount();

    // 2. Update Recommendations
    const suggestions = getSuggestions(selectedMovieId);
    renderSuggestions(suggestions);

    // 3. Manage Queue Feature
    manageWaitingList(selectedMovieId);
}


function initializeSystem() {
    const savedMovieId = localStorage.getItem('selectedMovieId');
    const savedSeats = JSON.parse(localStorage.getItem('selectedSeatsIndices'));

    if (savedMovieId) {
        movieSelect.value = savedMovieId;
        const currentMovie = movieData.find(m => m.id === savedMovieId);
        ticketPrice = currentMovie ? currentMovie.price : movieData[0].price;
    } else {
        ticketPrice = movieData[0].price; 
    }
    
    if (savedSeats !== null && savedSeats.length > 0) {
        selectedSeatsIndices = savedSeats;
    }

    const currentMovie = movieData.find(m => m.id === movieSelect.value);
    if (currentMovie) {
        updateAppViews(currentMovie.id); 
    }
}


// --- Event Listeners ---

movieSelect.addEventListener('change', (e) => {
    const selectedMovieId = e.target.value;
    const currentMovie = movieData.find(m => m.id === selectedMovieId);

    selectedSeatsIndices = []; 
    ticketPrice = currentMovie.price;

    updateAppViews(selectedMovieId);
});

seatMap.addEventListener('click', (e) => {
    const seat = e.target;
    
    if (seat.classList.contains('seat') && !seat.classList.contains('occupied')) {
        seat.classList.toggle('selected');
        updateSelectedCount(); 
    }
    
    if (movieSelect.value === 'sholay') {
         manageWaitingList('sholay'); 
    }
});

confirmButton.addEventListener('click', confirmSeats);


// --- Initialization ---
populateMovies();
initializeSystem();