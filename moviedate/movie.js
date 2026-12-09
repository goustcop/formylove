const customWords = [
    "Princess Bride",
    "Muppets Movie",
    "Pizza Movie",
    "Nirvana the Band the Show the Movie",
    "Back to the Future",
    "Whiplash",
    "Interstellar",
    "You Can See Everything",
    "The Invite",
    "Coyote vs Acme",
    "Hoppers",
    "Iron Lung",
    "Weapons",
    "Turning Red",
    "Pixels",
    "Megamind",
    "Baby Driver",
    "South Park: Bigger, Longer, and Uncut",
    "The Trueman Show",
    "The Blues Brothers",
    "Ponyo",
    "I Saw the TV Glow",
    "Spirited Away"
];

const result = document.querySelector("#movie-result");
const button = document.querySelector("#pick-movie");

function pickMovie() {
    const index = Math.floor(Math.random() * customWords.length);
    const movie = customWords[index];

    result.textContent = `The movie for your date is ${movie}.`;
}

button.addEventListener("click", pickMovie);
