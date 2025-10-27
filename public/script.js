const socket = io();

// Atualiza os dados do painel
socket.on("dashboardData", (data) => {
  document.getElementById("usersCount").textContent = data.totalUsers;
  document.getElementById(
    "popularRoom"
  ).textContent = `${data.mostPopularRoom.name} (${data.mostPopularRoom.count})`;

  // Atualiza a listagem de rooms
  const roomsList = document.getElementById("roomsList");
  if (roomsList) {
    // Clear existing
    roomsList.innerHTML = "";
    const entries = Object.entries(data.rooms || {});
    if (entries.length === 0) {
      roomsList.textContent = "Nenhuma room ativa";
    } else {
      const ul = document.createElement("ul");
      for (const [name, count] of entries) {
        const li = document.createElement("li");
        li.textContent = `${name} — ${count} user(s)`;
        ul.appendChild(li);
      }
      roomsList.appendChild(ul);
    }
  }
});

// Entrar em uma room
document.getElementById("joinBtn").addEventListener("click", () => {
  const roomName = document.getElementById("roomInput").value.trim();
  if (roomName) {
    socket.emit("joinRoom", roomName);
    alert(`Você entrou na room: ${roomName}`);
  }
});
