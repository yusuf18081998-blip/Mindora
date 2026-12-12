// Tugma bosilganda sanaymiz
let son = 0
document.getElementById("tugma").addEventListener("click", () => {
  son++
  document.getElementById("natija").textContent = `Siz ${son} marta bosdingiz`
})
