const coins = document.getElementById("coins");
const overview = document.getElementById("overview");

let chart;
let currentCoin="bitcoin";
let days=30;

let cache={}; // prevent multiple calls

function setDays(d){
days=d;
loadChart(currentCoin);
}

/* safe fetch with retry */
async function safeFetch(url){
try{
const res=await fetch(url);
return await res.json();
}catch(e){
console.log("retrying...");
await new Promise(r=>setTimeout(r,1000));
const res=await fetch(url);
return await res.json();
}
}

/* load stats */
async function loadStats(coin){

if(cache[coin]){
renderStats(cache[coin]);
return;
}

const data=await safeFetch(
`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coin}`
);

cache[coin]=data[0];
renderStats(data[0]);
}

function renderStats(d){
overview.innerHTML=`
<div class="stat">Price<h2>$${d.current_price}</h2></div>
<div class="stat">24h<h2>${d.price_change_percentage_24h?.toFixed(2)}%</h2></div>
<div class="stat">Volume<h2>$${d.total_volume}</h2></div>
<div class="stat">Market Cap<h2>$${d.market_cap}</h2></div>
`;
}

/* chart */
async function loadChart(coin){
currentCoin=coin;

loadStats(coin);

const data=await safeFetch(
`https://api.coingecko.com/api/v3/coins/${coin}/market_chart?vs_currency=usd&days=${days}`
);

const prices=data.prices.map(p=>p[1]);

const ctx=document.getElementById("chart").getContext("2d");

if(chart) chart.destroy();

const gradient=ctx.createLinearGradient(0,0,0,400);
gradient.addColorStop(0,"rgba(99,102,241,0.4)");
gradient.addColorStop(1,"rgba(99,102,241,0)");

chart=new Chart(ctx,{
type:"line",
data:{
labels:prices,
datasets:[{
data:prices,
borderColor:"#6366f1",
backgroundColor:gradient,
fill:true,
tension:.4,
pointRadius:0
}]
},
options:{
plugins:{legend:{display:false}},
interaction:{
intersect:false,
mode:'index'
},
scales:{
x:{display:false},
y:{grid:{color:"rgba(255,255,255,0.05)"}}
}
}
});
}

loadChart("bitcoin");

/* load coins once */
async function loadCoins(){

const data=await safeFetch(
"https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&per_page=12"
);

coins.innerHTML="";

data.forEach(c=>{
const div=document.createElement("div");
div.className="coin";

div.innerHTML=`
<div class="coin-row">
<img src="${c.image}">
<div>
<h4>${c.name}</h4>
<span>${c.symbol.toUpperCase()}</span>
</div>
</div>

<h2>$${c.current_price}</h2>
<p class="${c.price_change_percentage_24h>0?'up':'down'}">
${c.price_change_percentage_24h.toFixed(2)}%
</p>
`;

div.onclick=()=>loadChart(c.id);

coins.appendChild(div);
});
}

loadCoins();