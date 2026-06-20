console.log("SCRIPT LOADED");
let generatedItinerary = "";
function setFilter(btn) {
  document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}

function likeHotel(btn) {
  let name = btn.parentElement.querySelector("h3").innerText;

  if (btn.innerText === "♡") {
    btn.innerText = "♥";
    btn.style.color = "red";
    localStorage.setItem(name, "liked");
  } else {
    btn.innerText = "♡";
    btn.style.color = "white";
    localStorage.removeItem(name);
  }
}


let container =
document.getElementById(
"cardContainer"
);

function slideLeft() {

    if(container){

        container.scrollBy({
            left:-260,
            behavior:"smooth"
        });

    }

}

function slideRight() {
    if(container){

        container.scrollBy({
            left:-260,
            behavior:"smooth"
        });

    }

}

function scrollTopPage() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function loadHotels() {

    const response =
    await fetch(
        "http://localhost:3000/hotels"
    );

    const data =
    await response.json();

    console.log(data);
}


if(
    !localStorage.getItem("user") &&
    !window.location.pathname.includes("login.html")
){
    window.location.href =
    "login.html";
}

window.onload = function () {

    document
    .querySelectorAll(".card")
    .forEach(card => {

        let name =
        card.querySelector("h3")
        .innerText;

        let btn =
        card.querySelector(".fav");

        if(localStorage.getItem(name)){
            btn.innerText = "♥";
            btn.style.color = "red";
        if(
document.getElementById(
"savedTrips"
)
){

    loadSavedTrips();

}
        }
        

    });

    loadWeather();
    loadUserDashboard();
    loadFavoriteTrips();

};
async function loadWeather(){
    
    if(
        !document.getElementById("temp")
    ){
        return;
    }

    const url =
    "https://api.open-meteo.com/v1/forecast?latitude=35.0116&longitude=135.7681&current=temperature_2m,weather_code";
    const response =
    await fetch(url);

    const data =
    await response.json();

    document
    .getElementById("temp")
    .innerText =
    data.current.temperature_2m + "°C";

    document
    .getElementById("weatherText")
    .innerText =
    getWeatherText(
      data.current.weather_code
    );

    const icon =
    document.querySelector(
      ".weather-icon"
    );

    const code =
    data.current.weather_code;

    if(code === 0){

        icon.innerHTML = "☀";

    }
    else if(code <= 3){

        icon.innerHTML = "⛅";

    }
    else if(code <= 67){

        icon.innerHTML = "🌧";

    }
    else{

        icon.innerHTML = "☁";

    }
}
function getWeatherText(code){

    if(code === 0)
        return "Clear Sky";

    if(code <= 3)
        return "Partly Cloudy";

    if(code <= 48)
        return "Fog";

    if(code <= 67)
        return "Rain";

    if(code <= 77)
        return "Snow";

    return "Cloudy";
}
function openRegisterModal(){

    document
    .getElementById(
      "registerModal"
    )
    .style.display =
    "flex";
}

function closeRegisterModal(){

    document
    .getElementById(
    "registerModal"
    )
    .style.display = "none";
}
async function registerUser(){

    const username =
    document.getElementById("username").value;

    const email =
    document.getElementById("email").value;

    const password =
    document.getElementById("password").value;

    if(
        !username ||
        !email ||
        !password
    ){

        alert("Fill all fields");

        return;
    }

    const response =
    await fetch(
        "http://localhost:3000/register",
        {
            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                username,
                email,
                password
            })
        }
    );

    const data =
    await response.json();

    if(data.success){

        alert(
        "Registration Successful"
        );

    }else{

        alert(
        "Registration Failed"
        );

    }
}
async function loginUser(){

    const email =
    document.getElementById(
    "loginEmail"
    ).value;

    const password =
    document.getElementById(
    "loginPassword"
    ).value;

    const response =
    await fetch(

        "http://localhost:3000/login",

        {
            method:"POST",

            headers:{
                "Content-Type":
                "application/json"
            },

            body:JSON.stringify({

                email,
                password

            })

        }

    );

    const data =
    await response.json();

    if(data.success){

        localStorage.setItem(
            "user",
            data.username
        );

        alert(
            "Welcome " +
            data.username
        );

        window.location.href =
        "index.html";

    }
    else{

        alert(
            "Invalid Credentials"
        );

    }

}
function logoutUser(){

    localStorage.removeItem(
        "user"
    );

    window.location.href =
    "login.html";

}

function loadUserDashboard(){

    const username =
    localStorage.getItem(
        "user"
    );

    const dashboard =
    document.getElementById(
        "userDashboard"
    );

    if(
        username &&
        dashboard
    ){

        dashboard.innerHTML =
"👤 " + username;

    }

}

async function generateItinerary(){

    const destination =
document.getElementById(
"destination"
).value;

    const budget =
    document.getElementById(
    "budget"
    ).value;

    const days =
    document.getElementById(
    "days"
    ).value;

    const interests =
    document.getElementById(
    "interest"
    ).value;

    document
    .getElementById(
    "result"
    ).innerHTML =
    "Generating...";

    const response =
    await fetch(

"http://localhost:3000/generate-itinerary",

{
    method:"POST",

    headers:{
      "Content-Type":
      "application/json"
    },

    body:JSON.stringify({

        destination,
        budget,
        days,
        interests

    })

});
    console.log("Response:",response);
    const data = await response.json();

    generatedItinerary = data.itinerary;

    console.log("Data:",data);

    document
    .getElementById(
    "result"
    ).innerHTML =
    `<pre>${data.itinerary}</pre>`;
}

async function saveTrip(){

    const destination =
    document.getElementById(
    "destination"
    ).value;

    const username =
    localStorage.getItem(
    "user"
    );

    const response =
    await fetch(

"http://localhost:3000/save-trip",

{
    method:"POST",

    headers:{
        "Content-Type":
        "application/json"
    },

    body:JSON.stringify({

        username,
        destination,

        itinerary:
        generatedItinerary

    })

});
    
    const data =
    await response.json();

    if(data.success){

        alert(
        "Trip Saved"
        );

        loadSavedTrips();

    }

}
async function loadSavedTrips(){

    const username =
    localStorage.getItem(
    "user"
    );

    const response =
    await fetch(

"http://localhost:3000/saved-trips/" +
username

);

    const trips =
    await response.json();

    let html = "";

    trips.forEach(trip=>{

       html += `

<div class="trip-card">

    <h3>${trip.destination}</h3>

    <pre>${trip.itinerary}</pre>

    <button
    onclick="favoriteTrip(${trip.id})">

        ⭐ Favorite

    </button>

</div>

`;

    });

    document
    .getElementById(
    "savedTrips"
    )
    .innerHTML =
    html;

}

async function favoriteTrip(id){

    const username =
    localStorage.getItem("user");

    const response =
    await fetch(

    "http://localhost:3000/favorite-trip",

    {

        method:"POST",

        headers:{
            "Content-Type":
            "application/json"
        },

        body:JSON.stringify({

            username,
            tripId:id

        })

    }

    );

    const data =
    await response.json();

    if(data.success){

        alert(
        "Added To Favorites"
        );

        loadFavoriteTrips();

    }

}
async function loadFavoriteTrips(){

    const username =
    localStorage.getItem(
    "user"
    );

    const response =
    await fetch(

    "http://localhost:3000/favorite-trips/" +
    username

    );

    const trips =
    await response.json();

    let html = "";

    trips.forEach(trip=>{

        html += `

        <div class="trip-card favorite">

            <h3>

            ⭐ ${trip.destination}

            </h3>

            <pre>

            ${trip.itinerary}

            </pre>

        </div>

        `;

    });

    document
    .getElementById(
    "favoriteTrips"
    )
    .innerHTML =
    html;

}
function exportPDF(){

    if(!generatedItinerary){

        alert(
        "Generate itinerary first"
        );

        return;
    }

    const encoded =
    encodeURIComponent(
    generatedItinerary
    );

    window.open(

"http://localhost:3000/export-pdf?itinerary=" +
encoded,

"_blank"

    );

}