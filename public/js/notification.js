document.addEventListener("DOMContentLoaded", () => {
  const notification = document.querySelector(".notification");
  if (notification) {
    setTimeout(() => {
      notification.remove();
    }, 4000);
  }
});
