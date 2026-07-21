const search = document.getElementById("search");
const submit = document.getElementById("submit");
const random = document.getElementById("random");

const resultHeading = document.getElementById("meal-result-heading");
const mealsEl = document.getElementById("meals");
const singleMealEl = document.getElementById("single-meal-container");

// ================= SEARCH MEAL =================

submit.addEventListener("submit", findMeal);

function findMeal(e) {
    e.preventDefault();

    const searchTerm = search.value.trim();

    if (searchTerm === "") {
        alert("Please enter a meal name.");
        return;
    }

    fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${searchTerm}`)
        .then(res => res.json())
        .then(data => {

            singleMealEl.innerHTML = "";

            if (data.meals === null) {

                resultHeading.innerHTML = `No meal found for "${searchTerm}"`;
                mealsEl.innerHTML = "";

            } else {

                resultHeading.innerHTML = `Search Results for "${searchTerm}"`;

                mealsEl.innerHTML = data.meals.map(meal => `
                    <div class="meal">
                        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
                        <div class="meal-info" data-mealid="${meal.idMeal}">
                            <h3>${meal.strMeal}</h3>
                        </div>
                    </div>
                `).join("");

            }

        })
        .catch(err => {
            console.error(err);
            alert("Something went wrong.");
        });
}

// ================= CLICK MEAL =================

mealsEl.addEventListener("click", (e) => {

    const meal = e.target.closest(".meal");

    if (!meal) return;

    const mealID = meal.querySelector(".meal-info").dataset.mealid;

    getMealById(mealID);

});

// ================= GET MEAL BY ID =================

function getMealById(id) {

    fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`)
        .then(res => res.json())
        .then(data => {

            if (data.meals) {
                addMealToDOM(data.meals[0]);

                window.scrollTo({
                    top: document.body.scrollHeight,
                    behavior: "smooth"
                });
            }

        })
        .catch(err => console.error(err));

}

// ================= RANDOM MEAL =================

random.addEventListener("click", () => {

    mealsEl.innerHTML = "";
    resultHeading.innerHTML = "";
    singleMealEl.innerHTML = "";

    fetch("https://www.themealdb.com/api/json/v1/1/random.php")
        .then(res => res.json())
        .then(data => {

            addMealToDOM(data.meals[0]);

        })
        .catch(err => console.error(err));

});

// ================= DISPLAY MEAL =================

function addMealToDOM(meal) {

    const ingredients = [];

    // Get Ingredients
    for (let i = 1; i <= 20; i++) {

        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];

        if (ingredient && ingredient.trim() !== "") {

            ingredients.push(
                `${ingredient}${measure && measure.trim() ? " - " + measure : ""}`
            );

        }

    }

    // Convert instructions into steps
    const instructionSteps = meal.strInstructions
        .replace(/\r\n/g, "\n")
        .split(/\n+/)
        .filter(step => step.trim() !== "")
        .map((step, index) => `
            <div class="step">
                <span class="step-number">Step ${index + 1}</span>
                <p>${step.trim()}</p>
            </div>
        `)
        .join("");

    singleMealEl.innerHTML = `
        <div class="single-meal">

            <h1>${meal.strMeal}</h1>

            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">

            <div class="single-meal-info">
                ${meal.strCategory ? `<p><strong>Category:</strong> ${meal.strCategory}</p>` : ""}
                ${meal.strArea ? `<p><strong>Area:</strong> ${meal.strArea}</p>` : ""}
            </div>

            <h2>Ingredients</h2>

            <ul>
                ${ingredients.map(item => `<li>${item}</li>`).join("")}
            </ul>

            <h2>Instructions</h2>

            <div class="instructions">
                ${instructionSteps}
            </div>

        </div>
    `;
}