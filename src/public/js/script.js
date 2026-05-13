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

const avatarStyles = ["adventurer", "avataaars", "big-ears", "croodles", "fun-emoji", "lorelei", "micah", "notionists", "open-peeps", "personas"];

socket.on("message", ({ user, message, date }) => {
  const style = avatarStyles[Math.floor(Math.random() * avatarStyles.length)];
  const seed = Math.floor(Math.random() * 1000);
  const avatarUrl = `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}`;
  const msg = document.createRange().createContextualFragment(`
    <div class="message">
      <div class="avatar"><img src="${avatarUrl}" alt="avatar" /></div>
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
