const socket = io();

const send = document.querySelector("#send-message");
const allMessages = document.querySelector("#all-messages");
const messageInput = document.querySelector("#message");

send.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});

function sendMessage() {
  const text = messageInput.value.trim();
  if (!text) return;
  socket.emit("message", text);
  messageInput.value = "";
}

socket.on("message", ({ user, message, date }) => {
  const initial = user.charAt(0).toUpperCase();
  const msg = document.createRange().createContextualFragment(`
    <div class="message">
      <div class="avatar">${initial}</div>
      <div class="message-body">
        <div class="user-info">
          <span class="username">${user}</span>
          <span class="time">${date}</span>
        </div>
        <p>${message}</p>
      </div>
    </div>
  `);
  allMessages.append(msg);
  allMessages.scrollTop = allMessages.scrollHeight;
});

let typingTimeout;

messageInput.addEventListener("input", () => {
  socket.emit("typing", { user: document.cookie.split("=").pop() });

  clearTimeout(typingTimeout);

  typingTimeout = setTimeout(() => {
    socket.emit("stopTyping");
  }, 1000);
});

socket.on("typing", (data) => {
  document.getElementById("typing").innerText = `${data.user} está escribiendo...`;
});

socket.on("stopTyping", () => {
  document.getElementById("typing").innerText = "";
});
