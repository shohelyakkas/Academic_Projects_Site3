// ChatGPT Conversation Links:
// 1. https://chatgpt.com/share/67e6f03a-4124-8003-a81a-c1334cb9334c
// 2.https://chatgpt.com/share/67e6f049-7500-8003-8925-4d941ccfd2f8
// Add as many links as needed


"use strict";

// Select elements from the DOM
const fileInput = document.getElementById("moviefile");
const fileNameDisplay = document.getElementById("filename"); 
const yearFilter = document.getElementById("movie-year");
const directorFilter = document.getElementById("movie-director");
const orderFilter = document.getElementById("movie-order");
const searchInput = document.getElementById("movie-search");
const movieContainer = document.getElementById("movie-posters");

let movies = []; 

// Handle file upload
fileInput.addEventListener("change", function (event) {
    const file = event.target.files[0];
    if (file) {
        fileNameDisplay.textContent = file.name;
        const reader = new FileReader();
        reader.onload = function (e) {
            try {
                const jsonData = JSON.parse(e.target.result);
                movies = jsonData.movies; // Access the "movies" array
                populateFilters(); // Populate the filters dynamically
                displayMovies(movies); // Display all movies initially
            } catch (error) {
                console.error("Error parsing JSON file:", error);
                alert("Invalid JSON file format. Please check and try again.");
            }
        };
        reader.readAsText(file); // Read file as text
    } else {
        fileNameDisplay.textContent = "Choose File"; // Reset if no file is selected
    }
});

// Populate filters for years and directors
function populateFilters() {
    const years = [...new Set(movies.map(movie => movie.releaseDate.split(" ")[2]))];
    const directors = [...new Set(movies.map(movie => movie.director))];

    // Sort years (descending) and directors (alphabetically)
    years.sort((a, b) => b - a);
    directors.sort((a, b) => a.localeCompare(b));

    // Populate year filter
    yearFilter.innerHTML = '<option>All Years</option>';
    years.forEach(year => {
        const option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    });

    // Populate director filter
    directorFilter.innerHTML = '<option>All Directors</option>';
    directors.forEach(director => {
        const option = document.createElement("option");
        option.value = director;
        option.textContent = director;
        directorFilter.appendChild(option);
    });
}

// Display movies dynamically
function displayMovies(filteredMovies) {
    movieContainer.innerHTML = ""; // Clear previous movies
    if (filteredMovies.length === 0) {
        // No results message
        movieContainer.innerHTML = "<p>No movies found!</p>";
        return;
    }

    filteredMovies.forEach(movie => {
        const movieCard = document.createElement("div");
        movieCard.className = "movie";

        // Create movie card structure
        movieCard.innerHTML = `
            <img src="images/${movie.posterUrl}" alt="${movie.title}" />
            <div class="movie-info">
                <div class="movie-title">${movie.title}</div>
                <div class="movie-director">Directed by: ${movie.director}</div>
                <div class="movie-year-rating">${movie.releaseDate} | IMDb: ${movie.imdbRating}</div>
            </div>
        `;

        movieContainer.appendChild(movieCard);
    });
}

function applyFilters() {
    let filteredMovies = [...movies];

    const selectedYear = yearFilter.value;
    const selectedDirector = directorFilter.value;
    const sortOrder = orderFilter.value;

    // Filter by year
    if (selectedYear !== "All Years") {
        filteredMovies = filteredMovies.filter(movie => movie.releaseDate.includes(selectedYear));
    }

    // Filter by director
    if (selectedDirector !== "All Directors") {
        filteredMovies = filteredMovies.filter(movie => movie.director === selectedDirector);
    }

    // Search by title
    const searchText = searchInput.value.toLowerCase();
    if (searchText) {
        filteredMovies = filteredMovies.filter(movie => movie.title.toLowerCase().includes(searchText));
    }

    // Sort movies by year (ascending or descending) and then alphabetically if in the same year
    filteredMovies.sort((a, b) => {
        const yearA = new Date(a.releaseDate).getFullYear();
        const yearB = new Date(b.releaseDate).getFullYear();

        if (sortOrder === "Ascending") {
            // Sort by year (ascending), then by title (A-Z)
            if (yearA !== yearB) {
                return yearA - yearB; // Year in ascending order
            }
            return a.title.localeCompare(b.title); // Alphabetical by title if years are the same
        } else if (sortOrder === "Descending") {
            // Sort by year (descending), then by title (A-Z)
            if (yearA !== yearB) {
                return yearB - yearA; // Year in descending order
            }
            return a.title.localeCompare(b.title); // Alphabetical by title if years are the same
        }
    });

    // Check if no movies are found
    if (filteredMovies.length === 0) {
        movieContainer.innerHTML = "<p>No movies found!</p>";
    } else {
        displayMovies(filteredMovies);
    }
}

// Event listeners for filters and search input
yearFilter.addEventListener("change", applyFilters);
directorFilter.addEventListener("change", applyFilters);
orderFilter.addEventListener("change", applyFilters);
searchInput.addEventListener("input", applyFilters);
