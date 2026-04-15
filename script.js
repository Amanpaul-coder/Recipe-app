// --- SELECTORS ---
// Login Selectors
const loginContainer = document.getElementById('loginContainer');
const mainApp = document.getElementById('mainApp');
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const userGreeting = document.getElementById('userGreeting');
const logoutBtn = document.getElementById('logoutBtn');

// Subscription Selectors
const subModal = document.getElementById('subscriptionModal');
const closeSubBtn = document.querySelector('.close-sub-btn');
const paymentForm = document.getElementById('paymentForm');
const subStatusSpan = document.getElementById('subStatus');

// Recipe App Selectors
const searchBox = document.querySelector('.searchBox');
const searchBtn = document.querySelector('.searchbtn');
const recipeContainer = document.querySelector('.recipe-container');
const recipeDetailsContent = document.querySelector('.recipe-details-content');
const recipeCloseBtn = document.querySelector('.recipe-close-btn');
const recipeDetails = document.querySelector('.recipe-details');

// --- APP STATE ---
let currentUser = null;
let isSubscribed = false;

// --- INITIAL LOAD & LOGIN ---
window.addEventListener('load', () => {
    const storedUser = localStorage.getItem('recipeAppUser');
    const storedSub = localStorage.getItem('recipeAppSubStatus');

    if (storedUser) {
        currentUser = storedUser;
        isSubscribed = storedSub === 'true'; // Convert string 'true' to boolean
        showApp(storedUser);
        updateSubUI();
    } else {
        loginContainer.style.display = 'flex';
        mainApp.style.display = 'none';
    }
});

// Login Logic
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = usernameInput.value.trim();
    if (user) {
        localStorage.setItem('recipeAppUser', user);
        currentUser = user;
        // New users start as Free
        localStorage.setItem('recipeAppSubStatus', 'false');
        isSubscribed = false;
        
        showApp(user);
        updateSubUI();
    }
});

// Logout Logic
logoutBtn.addEventListener('click', () => {
    localStorage.clear(); // Clears user and subscription
    location.reload();
});

// Helper to switch screens
function showApp(name) {
    loginContainer.style.display = 'none';
    mainApp.style.display = 'block';
    userGreeting.textContent = `Hello, ${name}`;
}

// Update the badge in header
function updateSubUI() {
    if(isSubscribed) {
        subStatusSpan.textContent = "Premium 👑";
        subStatusSpan.classList.add('premium');
    } else {
        subStatusSpan.textContent = "Free Plan";
        subStatusSpan.classList.remove('premium');
    }
}

// --- SUBSCRIPTION LOGIC ---
function openSubscriptionModal() {
    recipeDetails.style.display = "none"; // Close recipe popup
    subModal.style.display = "flex"; // Open pay popup
}

closeSubBtn.addEventListener('click', () => {
    subModal.style.display = "none";
});

// Mock Payment Processing
paymentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = document.querySelector('.pay-btn');
    const originalText = btn.textContent;
    btn.textContent = "Processing Payment...";
    
    // Simulate a 1.5 second delay
    setTimeout(() => {
        isSubscribed = true;
        localStorage.setItem('recipeAppSubStatus', 'true');
        
        updateSubUI();
        subModal.style.display = "none";
        btn.textContent = originalText;
        alert("Payment Successful! Enjoy Premium Access.");
    }, 1500);
});

// --- RECIPE FETCHING LOGIC ---
const fetchRecipes = async (query) => {
    recipeContainer.innerHTML = "<h2>Fetching Recipes...</h2>";
    try {
        const data = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`);
        const response = await data.json();

        recipeContainer.innerHTML = ""; // Clear loading text

        if (response.meals) {
            response.meals.forEach(meal => {
                const recipeDiv = document.createElement('div');
                recipeDiv.classList.add('recipe');
                recipeDiv.innerHTML = `
                    <img src="${meal.strMealThumb}">
                    <h3>${meal.strMeal}</h3>
                    <p><span>${meal.strArea}</span> Dish</p>
                    <p>Belongs to <span>${meal.strCategory}</span> category</p>
                `;
                
                const button = document.createElement('button');
                button.textContent = "View Recipe";
                recipeDiv.appendChild(button);

                button.addEventListener('click', () => {
                    openRecipePopup(meal);
                });

                recipeContainer.appendChild(recipeDiv);
            });
        } else {
            recipeContainer.innerHTML = "<h2>No recipes found. Try a different term.</h2>";
        }
    } catch (error) {
        recipeContainer.innerHTML = "<h2>Error fetching recipes. Check connection.</h2>";
    }
}

const fetchIngredients = (meal) => {
    let ingredientsList = "";
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        if (ingredient) {
            const measure = meal[`strMeasure${i}`];
            ingredientsList += `<li>${measure} ${ingredient}</li>`;
        } else {
            break;
        }
    }
    return ingredientsList;
}

const openRecipePopup = (meal) => {
    // Logic: Check Subscription status before showing video
    let videoContent = '';

    if (meal.strYoutube) {
        if (isSubscribed) {
            // User is Premium -> Show Link
            videoContent = `
                <div class="recipe-youtube-link">
                    <a href="${meal.strYoutube}" target="_blank">Watch Video Preparation <i class="fab fa-youtube"></i></a>
                </div>`;
        } else {
            // User is Free -> Show Lock
            videoContent = `
                <div class="locked-btn" onclick="openSubscriptionModal()">
                    Watch Video (Premium Only) <i class="fas fa-lock"></i>
                </div>`;
        }
    }

    recipeDetailsContent.innerHTML = `
        <h2 class="recipeName">${meal.strMeal}</h2>
        <h3>Ingredients:</h3>
        <ul class="ingredientList">${fetchIngredients(meal)}</ul>
        <div class="recipeInstructions">
            <h3>Instructions:</h3>
            <p>${meal.strInstructions}</p>
        </div>
        ${videoContent}
    `;
    
    recipeDetails.style.display = "block";
}

recipeCloseBtn.addEventListener('click', () => {
    recipeDetails.style.display = "none";
});

// Event Listeners for Search
searchBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const searchInput = searchBox.value.trim();
    if (!searchInput) {
        recipeContainer.innerHTML = `<h2>Type the meal in the search box</h2>`;
        return;
    }
    fetchRecipes(searchInput);
});

searchBox.addEventListener('keypress', (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        searchBtn.click();
    }
});