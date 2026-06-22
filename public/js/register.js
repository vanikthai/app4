const form = document.getElementById("registerForm");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {

  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  message.innerHTML = "Processing...";

  try {

    const res = await fetch("/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username,
        password
      })
    });

    // ตรวจ status
    if (!res.ok) {
      throw new Error("Server returned " + res.status);
    }

    // ตรวจ content type
    const contentType = res.headers.get("content-type");

    if (!contentType || !contentType.includes("application/json")) {
      throw new Error("Invalid response from server");
    }

    const data = await res.json();

    if (data.success) {

      message.innerHTML =
        "<span class='text-green-600'>Register success</span>";

      form.reset();

    } else {

      message.innerHTML =
        "<span class='text-red-600'>" + data.message + "</span>";

    }

  } catch (err) {

    console.error("Register error:", err);

    message.innerHTML =
      "<span class='text-red-600'>" + err.message + "</span>";

  }

});